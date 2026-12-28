import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { buildReferenceHairstyleSpec, getHairstyleById, HAIRSTYLES } from '../shared/hairstyles';
import { recommendHairstyles } from '../shared/recommender';
import {
  REFERENCE_HAIRSTYLE_ID,
  type DailyMinutes,
  type FaceShape,
  type HairConstraints,
  type HairCurl,
  type HairDensity,
  type HairTexture,
  type HealthResponse,
  type Locale,
  type PreviewRequest,
  type PreviewResolution,
  type PreviewResponse,
  type StyleGoal,
  type StylingState,
} from '../shared/types';
import { resolveHairProvider, type WorkerEnv } from './providers/registry';
import {
  buildPreviewCacheKey,
  readCachedPreview,
  verifyTurnstileToken,
  writeCachedPreview,
  type PreviewCacheDatabase,
} from './security';

const MAX_PHOTO_DATA_URL_LENGTH = 2_500_000;

export const app = new Hono<{ Bindings: WorkerEnv }>();

app.use('/api/*', cors());

app.get('/api/health', (c) => {
  const provider = resolveHairProvider(c.env);
  const body: HealthResponse = {
    status: 'ok',
    provider: provider.name,
    mockMode: provider.isMock,
    hasDatabase: Boolean(c.env.DB),
    hasTempStorage: Boolean(c.env.TEMP_PHOTOS),
    hairstyleCount: HAIRSTYLES.length,
  };
  return c.json(body);
});

app.get('/api/hairstyles', (c) => {
  return c.json({ hairstyles: HAIRSTYLES });
});

app.post('/api/recommend', async (c) => {
  const raw: unknown = await c.req.json().catch(() => null);
  const constraints = parseConstraints(isRecord(raw) ? raw.constraints : raw);
  if (!constraints) {
    return c.json({ error: 'Invalid hair constraints payload.' }, 400);
  }
  const recommendations = recommendHairstyles(constraints);
  return c.json({ recommendations });
});

app.post('/api/preview', async (c) => {
  const raw: unknown = await c.req.json().catch(() => null);
  const request = parsePreviewRequest(raw);
  if (!request) {
    return c.json({ error: 'Invalid preview request payload.' }, 400);
  }

  const isReferenceMode = request.hairstyleId === REFERENCE_HAIRSTYLE_ID;
  if (isReferenceMode && !request.referencePhotoDataUrl) {
    return c.json({ error: 'Reference photo is required for custom reference mode.' }, 400);
  }

  const hairstyle = isReferenceMode
    ? buildReferenceHairstyleSpec(request.constraints)
    : getHairstyleById(request.hairstyleId);
  if (!hairstyle) {
    return c.json({ error: `Unknown hairstyle id: ${request.hairstyleId}` }, 404);
  }

  const clientIp = c.req.header('cf-connecting-ip') ?? 'local';
  const turnstileToken =
    request.turnstileToken ?? c.req.header('cf-turnstile-response') ?? undefined;
  const turnstileCheck = await verifyTurnstileToken({
    secretKey: c.env.TURNSTILE_SECRET_KEY,
    token: turnstileToken,
    remoteIp: c.req.header('cf-connecting-ip') ?? undefined,
  });
  if (!turnstileCheck.ok) {
    return c.json({ error: turnstileCheck.error }, 403);
  }

  const provider = resolveHairProvider(c.env);
  // 零成本模擬預覽直接跳過 D1／R2 快取讀寫與限流，避免未驗證的公開展示請求對免費儲存額度造成寫入放大
  const cacheKey = !provider.isMock ? await buildPreviewCacheKey(request, provider.name) : null;
  const cached = cacheKey
    ? await readCachedPreview(c.env.DB, c.env.TEMP_PHOTOS, cacheKey).catch(() => null)
    : null;
  if (cached) {
    const cachedBody: PreviewResponse = {
      provider: cached.providerName,
      isMock: provider.isMock,
      imageDataUrl: cached.imageDataUrl,
      hairstyleId: hairstyle.id,
      resolution: request.resolution,
      stylingState: request.stylingState,
      salonCard: cached.salonCard,
      identityCheckStatus: provider.isMock ? 'skipped_mock' : 'pending_client_check',
      cacheHit: true,
    };
    return c.json(cachedBody);
  }

  // 僅針對付費／非模擬 Provider 扣減 D1 每日限流，避免零成本公開展示頁在試玩第 4 次時被誤擋
  if (!provider.isMock && c.env.DB) {
    const limit = Number.parseInt(c.env.DAILY_FREE_PREVIEWS ?? '3', 10);
    const maxPerDay = Number.isFinite(limit) && limit > 0 ? limit : 3;
    const allowed = await consumeDailyQuota(c.env.DB, clientIp, maxPerDay);
    if (!allowed) {
      return c.json({ error: 'Daily preview limit reached. Please try again tomorrow.' }, 429);
    }
  }

  try {
    const result = await provider.generatePreview({
      photoDataUrl: request.photoDataUrl,
      referencePhotoDataUrl: request.referencePhotoDataUrl,
      hairstyle,
      constraints: request.constraints,
      resolution: request.resolution,
      stylingState: request.stylingState,
      locale: request.locale,
    });

    if (!provider.isMock && cacheKey) {
      await writeCachedPreview(c.env.DB, c.env.TEMP_PHOTOS, {
        cacheKey,
        hairstyleId: hairstyle.id,
        providerName: result.provider,
        imageDataUrl: result.imageDataUrl,
        salonCard: result.salonCard,
      }).catch(() => false);
    }

    const body: PreviewResponse = {
      provider: result.provider,
      isMock: result.isMock,
      imageDataUrl: result.imageDataUrl,
      hairstyleId: hairstyle.id,
      resolution: request.resolution,
      stylingState: request.stylingState,
      salonCard: result.salonCard,
      identityCheckStatus: result.identityCheckStatus,
      cacheHit: false,
    };
    return c.json(body);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Preview generation failed.';
    return c.json({ error: message }, 502);
  }
});

// Fallback non-API paths to static Vite assets on Cloudflare Workers
app.all('*', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.json({ error: 'Not found' }, 404);
});

async function consumeDailyQuota(
  db: PreviewCacheDatabase,
  clientKey: string,
  maxPerDay: number,
): Promise<boolean> {
  const usageDate = new Date().toISOString().slice(0, 10);
  const existing = await db
    .prepare('SELECT preview_count FROM daily_usage WHERE client_key = ? AND usage_date = ?')
    .bind(clientKey, usageDate)
    .first<{ preview_count: number }>();

  const currentCount = existing?.preview_count ?? 0;
  if (currentCount >= maxPerDay) return false;

  await db
    .prepare(
      `INSERT INTO daily_usage (client_key, usage_date, preview_count, updated_at)
       VALUES (?, ?, 1, datetime('now'))
       ON CONFLICT(client_key, usage_date)
       DO UPDATE SET preview_count = preview_count + 1, updated_at = datetime('now')`,
    )
    .bind(clientKey, usageDate)
    .run();

  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFaceShape(value: unknown): value is FaceShape {
  return (
    value === 'oval' ||
    value === 'round' ||
    value === 'square' ||
    value === 'heart' ||
    value === 'diamond' ||
    value === 'oblong'
  );
}

function isHairTexture(value: unknown): value is HairTexture {
  return value === 'fine' || value === 'medium' || value === 'coarse';
}

function isHairDensity(value: unknown): value is HairDensity {
  return value === 'thin' || value === 'medium' || value === 'thick';
}

function isHairCurl(value: unknown): value is HairCurl {
  return value === 'straight' || value === 'wavy' || value === 'curly';
}

function isDailyMinutes(value: unknown): value is DailyMinutes {
  return value === 0 || value === 3 || value === 10;
}

function isStyleGoal(value: unknown): value is StyleGoal {
  return value === 'safe' || value === 'refresh' || value === 'bold';
}

function isResolution(value: unknown): value is PreviewResolution {
  return value === '0.5K' || value === '1K';
}

function isStylingState(value: unknown): value is StylingState {
  return value === 'natural' || value === 'everyday' || value === 'styled';
}

function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'zh-TW';
}

function parseConstraints(raw: unknown): HairConstraints | null {
  if (!isRecord(raw)) return null;
  if (
    !isFaceShape(raw.faceShape) ||
    !isHairTexture(raw.texture) ||
    !isHairDensity(raw.density) ||
    !isHairCurl(raw.curl) ||
    !isDailyMinutes(raw.dailyMinutes) ||
    !isStyleGoal(raw.goal)
  ) {
    return null;
  }
  return {
    faceShape: raw.faceShape,
    texture: raw.texture,
    density: raw.density,
    curl: raw.curl,
    dailyMinutes: raw.dailyMinutes,
    goal: raw.goal,
  };
}

function isValidPhotoDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > MAX_PHOTO_DATA_URL_LENGTH) {
    return false;
  }
  return (
    value.startsWith('data:image/jpeg;base64,') ||
    value.startsWith('data:image/png;base64,') ||
    value.startsWith('data:image/webp;base64,') ||
    value.startsWith('data:image/svg+xml;')
  );
}

function parsePreviewRequest(raw: unknown): PreviewRequest | null {
  if (!isRecord(raw)) return null;
  if (!isValidPhotoDataUrl(raw.photoDataUrl)) return null;
  if (
    raw.referencePhotoDataUrl !== undefined &&
    !isValidPhotoDataUrl(raw.referencePhotoDataUrl)
  ) {
    return null;
  }
  if (typeof raw.hairstyleId !== 'string' || raw.hairstyleId.length === 0) return null;

  const constraints = parseConstraints(raw.constraints);
  if (!constraints) return null;

  return {
    photoDataUrl: raw.photoDataUrl,
    referencePhotoDataUrl: raw.referencePhotoDataUrl,
    hairstyleId: raw.hairstyleId,
    constraints,
    resolution: isResolution(raw.resolution) ? raw.resolution : '0.5K',
    stylingState: isStylingState(raw.stylingState) ? raw.stylingState : 'everyday',
    locale: isLocale(raw.locale) ? raw.locale : 'en',
    turnstileToken:
      typeof raw.turnstileToken === 'string' && raw.turnstileToken.trim().length > 0
        ? raw.turnstileToken.trim()
        : undefined,
  };
}

export default app;
