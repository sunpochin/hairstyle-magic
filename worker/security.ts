import type {
  LocalizedText,
  PreviewRequest,
  SalonCard,
  SalonInstructions,
} from '../shared/types';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const CACHE_OBJECT_PREFIX = 'previews/';

export interface TurnstileVerifyOptions {
  readonly secretKey?: string;
  readonly token?: string;
  readonly remoteIp?: string;
  readonly fetchImpl?: typeof fetch;
}

export type TurnstileVerifyResult =
  | { readonly ok: true; readonly skipped: boolean }
  | { readonly ok: false; readonly error: string };

export interface PreviewCacheEntry {
  readonly imageDataUrl: string;
  readonly salonCard: SalonCard;
  readonly providerName: string;
}

export interface CachePreparedStatement {
  bind(...values: readonly unknown[]): {
    first<T = Record<string, unknown>>(): Promise<T | null>;
    run(): Promise<unknown>;
  };
}

export interface PreviewCacheDatabase {
  prepare(query: string): CachePreparedStatement;
}

export interface PreviewCacheObject {
  text(): Promise<string>;
}

export interface PreviewCacheBucket {
  get(key: string): Promise<PreviewCacheObject | null>;
  put(
    key: string,
    value: string,
    options?: { readonly httpMetadata?: { readonly contentType?: string } },
  ): Promise<unknown>;
}

export interface PreviewCacheWriteInput {
  readonly cacheKey: string;
  readonly hairstyleId: string;
  readonly providerName: string;
  readonly imageDataUrl: string;
  readonly salonCard: SalonCard;
  readonly ttlHours?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isLocalizedText(value: unknown): value is LocalizedText {
  return (
    isRecord(value) &&
    typeof value.en === 'string' &&
    typeof value['zh-TW'] === 'string'
  );
}

function isSalonInstructions(value: unknown): value is SalonInstructions {
  return (
    isRecord(value) &&
    isLocalizedText(value.sidesSpec) &&
    isLocalizedText(value.topLength) &&
    isLocalizedText(value.fringeStyle) &&
    isLocalizedText(value.permAdvice) &&
    isLocalizedText(value.products) &&
    isLocalizedText(value.maintenanceNote)
  );
}

export function isSalonCard(value: unknown): value is SalonCard {
  if (!isRecord(value)) return false;
  if (typeof value.hairstyleId !== 'string' || typeof value.generatedBy !== 'string') {
    return false;
  }
  if (
    value.estimatedDailyMinutes !== 0 &&
    value.estimatedDailyMinutes !== 3 &&
    value.estimatedDailyMinutes !== 10
  ) {
    return false;
  }
  if (
    !isLocalizedText(value.hairstyleName) ||
    !isLocalizedText(value.summary) ||
    !isSalonInstructions(value.instructions)
  ) {
    return false;
  }
  if (!Array.isArray(value.tailoredWarnings)) return false;
  return value.tailoredWarnings.every((item) => isLocalizedText(item));
}

function isTurnstileApiPayload(value: unknown): value is { readonly success: boolean } {
  return isRecord(value) && typeof value.success === 'boolean';
}

/**
 * Verifies a Cloudflare Turnstile token when TURNSTILE_SECRET_KEY is configured.
 * Skips cleanly when unconfigured so local mock development requires zero keys.
 */
export async function verifyTurnstileToken(
  options: TurnstileVerifyOptions,
): Promise<TurnstileVerifyResult> {
  const secret = options.secretKey?.trim() ?? '';
  if (secret.length === 0) {
    return { ok: true, skipped: true };
  }

  const token = options.token?.trim() ?? '';
  if (token.length === 0) {
    return { ok: false, error: 'Human verification token is required.' };
  }

  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (options.remoteIp && options.remoteIp.trim().length > 0) {
    form.set('remoteip', options.remoteIp.trim());
  }

  const fetcher = options.fetchImpl ?? fetch;

  try {
    const response = await fetcher(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    if (!response.ok) {
      return { ok: false, error: 'Turnstile verification service returned an error.' };
    }

    const payload: unknown = await response.json().catch(() => null);
    if (!isTurnstileApiPayload(payload) || !payload.success) {
      return { ok: false, error: 'Turnstile verification failed. Please retry.' };
    }

    return { ok: true, skipped: false };
  } catch {
    return { ok: false, error: 'Turnstile verification service unavailable.' };
  }
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const view = new Uint8Array(digest);
  return Array.from(view, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Builds a deterministic SHA-256 cache key for preview deduplication across
 * identical photo + hairstyle + constraint + stylingState + provider requests.
 */
export async function buildPreviewCacheKey(
  request: PreviewRequest,
  providerName: string,
): Promise<string> {
  const canonical = JSON.stringify({
    providerName,
    hairstyleId: request.hairstyleId,
    resolution: request.resolution,
    stylingState: request.stylingState,
    locale: request.locale,
    constraints: {
      faceShape: request.constraints.faceShape,
      texture: request.constraints.texture,
      density: request.constraints.density,
      curl: request.constraints.curl,
      dailyMinutes: request.constraints.dailyMinutes,
      goal: request.constraints.goal,
    },
    photoDataUrl: request.photoDataUrl,
    referencePhotoDataUrl: request.referencePhotoDataUrl ?? '',
  });
  return sha256Hex(canonical);
}

/**
 * Reads a non-expired deduplicated preview from D1 metadata + R2 image object.
 * Raw generated images stay in R2 (24h lifecycle), never inside D1 rows.
 */
export async function readCachedPreview(
  db: PreviewCacheDatabase | undefined,
  tempPhotos: PreviewCacheBucket | undefined,
  cacheKey: string,
): Promise<PreviewCacheEntry | null> {
  if (!db || !tempPhotos) return null;

  const row = await db
    .prepare(
      `SELECT provider_name, image_object_key, salon_card_json
       FROM preview_cache
       WHERE cache_key = ? AND expires_at > datetime('now')`,
    )
    .bind(cacheKey)
    .first<{
      provider_name: string;
      image_object_key: string | null;
      salon_card_json: string;
    }>();

  if (!row || !row.image_object_key) return null;

  const parsedCardRaw: unknown = (() => {
    try {
      return JSON.parse(row.salon_card_json);
    } catch {
      return null;
    }
  })();

  if (!isSalonCard(parsedCardRaw)) return null;

  const object = await tempPhotos.get(row.image_object_key);
  if (!object) return null;

  const imageDataUrl = await object.text();
  if (imageDataUrl.length === 0) return null;

  return {
    imageDataUrl,
    salonCard: parsedCardRaw,
    providerName: row.provider_name,
  };
}

/**
 * Persists a generated preview in R2 + D1 preview_cache for 24h deduplication.
 */
export async function writeCachedPreview(
  db: PreviewCacheDatabase | undefined,
  tempPhotos: PreviewCacheBucket | undefined,
  input: PreviewCacheWriteInput,
): Promise<boolean> {
  if (!db || !tempPhotos) return false;

  const ttlHours = input.ttlHours ?? 24;
  const objectKey = `${CACHE_OBJECT_PREFIX}${input.cacheKey}`;
  const expiresAt = new Date(Date.now() + ttlHours * 3600_000)
    .toISOString()
    .slice(0, 19)
    .replace('T', ' ');

  await tempPhotos.put(objectKey, input.imageDataUrl, {
    httpMetadata: { contentType: 'text/plain; charset=utf-8' },
  });

  await db
    .prepare(
      `INSERT INTO preview_cache (
         cache_key, hairstyle_id, provider_name, image_object_key, salon_card_json, expires_at
       ) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(cache_key) DO UPDATE SET
         provider_name = excluded.provider_name,
         image_object_key = excluded.image_object_key,
         salon_card_json = excluded.salon_card_json,
         expires_at = excluded.expires_at`,
    )
    .bind(
      input.cacheKey,
      input.hairstyleId,
      input.providerName,
      objectKey,
      JSON.stringify(input.salonCard),
      expiresAt,
    )
    .run();

  return true;
}
