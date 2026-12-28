import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getHairstyleById, HAIRSTYLES } from '../shared/hairstyles';
import { recommendHairstyles } from '../shared/recommender';
import type {
  DailyMinutes,
  FaceShape,
  HairConstraints,
  HairCurl,
  HairDensity,
  HairTexture,
  HealthResponse,
  Locale,
  PreviewRequest,
  PreviewResolution,
  PreviewResponse,
  StyleGoal,
  StylingState,
} from '../shared/types';
import { resolveHairProvider, type WorkerEnv } from './providers/registry';
import {
  buildPreviewCacheKey,
  readCachedPreview,
  verifyTurnstileToken,
  writeCachedPreview,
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

  const hairstyle = getHairstyleById(request.hairstyleId);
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
  const cacheKey = await buildPreviewCacheKey(request, provider.name);
  const cached = await readCachedPreview(c.env.DB, c.env.TEMP_PHOTOS, cacheKey).catch(() => null);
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

  // Optional D1 per-IP daily quota check protects paid API budgets against spikes
  if (c.env.DB) {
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
      hairstyle,
      constraints: request.constraints,
      resolution: request.resolution,
      stylingState: request.stylingState,
      locale: request.locale,
    });

    await writeCachedPreview(c.env.DB, c.env.TEMP_PHOTOS, {
      cacheKey,
      hairstyleId: hairstyle.id,
      providerName: result.provider,
      imageDataUrl: result.imageDataUrl,
      salonCard: result.salonCard,
    }).catch(() => false);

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
  db: D1Database,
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

function parsePreviewRequest(raw: unknown): PreviewRequest | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.photoDataUrl !== 'string') return null;
  if (raw.photoDataUrl.length === 0 || raw.photoDataUrl.length > MAX_PHOTO_DATA_URL_LENGTH) {
    return null;
  }
  if (
    !raw.photoDataUrl.startsWith('data:image/jpeg;base64,') &&
    !raw.photoDataUrl.startsWith('data:image/png;base64,') &&
    !raw.photoDataUrl.startsWith('data:image/webp;base64,') &&
    !raw.photoDataUrl.startsWith('data:image/svg+xml;')
  ) {
    return null;
  }
  if (typeof raw.hairstyleId !== 'string' || raw.hairstyleId.length === 0) return null;

  const constraints = parseConstraints(raw.constraints);
  if (!constraints) return null;

  return {
    photoDataUrl: raw.photoDataUrl,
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
