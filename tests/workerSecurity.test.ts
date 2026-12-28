import { describe, expect, it, vi } from 'vitest';
import type { PreviewRequest, SalonCard } from '../shared/types';
import { app } from '../worker/index';
import {
  buildPreviewCacheKey,
  readCachedPreview,
  verifyTurnstileToken,
  writeCachedPreview,
  type PreviewCacheBucket,
  type PreviewCacheDatabase,
} from '../worker/security';

const SAMPLE_REQUEST: PreviewRequest = {
  photoDataUrl: 'data:image/png;base64,AAAA',
  hairstyleId: 'korean-textured-crop',
  constraints: {
    faceShape: 'oval',
    texture: 'medium',
    density: 'medium',
    curl: 'straight',
    dailyMinutes: 3,
    goal: 'safe',
  },
  resolution: '0.5K',
  stylingState: 'everyday',
  locale: 'en',
};

const SAMPLE_SALON_CARD: SalonCard = {
  hairstyleId: 'korean-textured-crop',
  hairstyleName: { en: 'Korean Textured Crop', 'zh-TW': '韓系層次短碎' },
  summary: { en: 'Clean everyday crop', 'zh-TW': '清爽好整理的韓系短碎' },
  instructions: {
    sidesSpec: { en: 'Low taper', 'zh-TW': '低漸層' },
    topLength: { en: '5 cm', 'zh-TW': '5 公分' },
    fringeStyle: { en: 'Textured fringe', 'zh-TW': '微層次瀏海' },
    permAdvice: { en: 'Optional down perm', 'zh-TW': '可視需求壓貼' },
    products: { en: 'Matte clay', 'zh-TW': '霧面髮泥' },
    maintenanceNote: { en: 'Trim every 4 weeks', 'zh-TW': '每 4 週修剪一次' },
  },
  tailoredWarnings: [],
  estimatedDailyMinutes: 3,
  generatedBy: 'catalog',
};

interface StoredCacheRow {
  provider_name: string;
  image_object_key: string;
  salon_card_json: string;
  expires_at: string;
}

function createFakeD1(rows: Map<string, StoredCacheRow>): PreviewCacheDatabase {
  return {
    prepare(query: string) {
      return {
        bind(...values: readonly unknown[]) {
          return {
            async first<T = Record<string, unknown>>(): Promise<T | null> {
              if (!query.includes('FROM preview_cache')) return null;
              const cacheKey = typeof values[0] === 'string' ? values[0] : '';
              const row = rows.get(cacheKey);
              if (!row) return null;
              // Simulate expires_at > datetime('now') filter
              const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
              if (row.expires_at <= nowIso) return null;
              return JSON.parse(JSON.stringify(row));
            },
            async run(): Promise<unknown> {
              if (query.includes('INSERT INTO preview_cache')) {
                const cacheKey = typeof values[0] === 'string' ? values[0] : '';
                const providerName = typeof values[2] === 'string' ? values[2] : '';
                const objectKey = typeof values[3] === 'string' ? values[3] : '';
                const salonCardJson = typeof values[4] === 'string' ? values[4] : '';
                const expiresAt = typeof values[5] === 'string' ? values[5] : '';
                rows.set(cacheKey, {
                  provider_name: providerName,
                  image_object_key: objectKey,
                  salon_card_json: salonCardJson,
                  expires_at: expiresAt,
                });
              }
              return { success: true };
            },
          };
        },
      };
    },
  };
}

function createFakeR2(store: Map<string, string>): PreviewCacheBucket {
  return {
    async get(key: string) {
      const value = store.get(key);
      if (value === undefined) return null;
      return {
        async text() {
          return value;
        },
      };
    },
    async put(key: string, value: string) {
      store.set(key, value);
      return null;
    },
  };
}

describe('verifyTurnstileToken', () => {
  it('skips verification cleanly when secret key is not configured', async () => {
    const result = await verifyTurnstileToken({});
    expect(result).toEqual({ ok: true, skipped: true });
  });

  it('rejects missing token when secret key is configured', async () => {
    const result = await verifyTurnstileToken({ secretKey: 'test-secret' });
    expect(result.ok).toBe(false);
  });

  it('verifies token against Cloudflare Turnstile siteverify API', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200 }),
    );
    const result = await verifyTurnstileToken({
      secretKey: 'test-secret',
      token: 'valid-token',
      remoteIp: '203.0.113.1',
      fetchImpl: mockFetch,
    });
    expect(result).toEqual({ ok: true, skipped: false });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('blocks /api/preview with 403 when TURNSTILE_SECRET_KEY is set without a token', async () => {
    const res = await app.request(
      '/api/preview',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(SAMPLE_REQUEST),
      },
      { TURNSTILE_SECRET_KEY: 'secret-configured' },
    );
    expect(res.status).toBe(403);
  });
});

describe('preview deduplication cache', () => {
  it('produces deterministic SHA-256 cache keys and changes when inputs change', async () => {
    const keyA = await buildPreviewCacheKey(SAMPLE_REQUEST, 'gemini');
    const keyB = await buildPreviewCacheKey(SAMPLE_REQUEST, 'gemini');
    const keyDifferentState = await buildPreviewCacheKey(
      { ...SAMPLE_REQUEST, stylingState: 'styled' },
      'gemini',
    );
    const keyDifferentProvider = await buildPreviewCacheKey(SAMPLE_REQUEST, 'mock');
    const keyWithReference = await buildPreviewCacheKey(
      { ...SAMPLE_REQUEST, referencePhotoDataUrl: 'data:image/png;base64,REFCUT' },
      'gemini',
    );

    expect(keyA).toBe(keyB);
    expect(keyA).toHaveLength(64);
    expect(keyDifferentState).not.toBe(keyA);
    expect(keyDifferentProvider).not.toBe(keyA);
    expect(keyWithReference).not.toBe(keyA);
  });

  it('writes and reads deduplicated previews using D1 + R2 mocks and expires stale entries', async () => {
    const d1Rows = new Map<string, StoredCacheRow>();
    const r2Objects = new Map<string, string>();

    const mockDb = createFakeD1(d1Rows);
    const mockR2 = createFakeR2(r2Objects);

    const cacheKey = await buildPreviewCacheKey(SAMPLE_REQUEST, 'gemini');
    const wrote = await writeCachedPreview(mockDb, mockR2, {
      cacheKey,
      hairstyleId: 'korean-textured-crop',
      providerName: 'gemini',
      imageDataUrl: 'data:image/png;base64,GENERATED',
      salonCard: SAMPLE_SALON_CARD,
    });
    expect(wrote).toBe(true);

    const cached = await readCachedPreview(mockDb, mockR2, cacheKey);
    expect(cached).not.toBeNull();
    expect(cached?.imageDataUrl).toBe('data:image/png;base64,GENERATED');
    expect(cached?.providerName).toBe('gemini');
    expect(cached?.salonCard.hairstyleId).toBe('korean-textured-crop');

    // Expire the entry and verify it is ignored
    const row = d1Rows.get(cacheKey);
    if (row) {
      row.expires_at = '2000-01-01 00:00:00';
    }
    const expired = await readCachedPreview(mockDb, mockR2, cacheKey);
    expect(expired).toBeNull();
  });

  it('skips D1 quota and D1/R2 cache reads/writes when running in zero-cost mock mode', async () => {
    let prepareCalls = 0;
    let r2Calls = 0;
    const dbWithSpy: PreviewCacheDatabase = {
      prepare() {
        prepareCalls += 1;
        return {
          bind() {
            return {
              async first<T = Record<string, unknown>>(): Promise<T | null> {
                return null;
              },
              async run(): Promise<unknown> {
                return { success: true };
              },
            };
          },
        };
      },
    };
    const r2WithSpy: PreviewCacheBucket = {
      async get() {
        r2Calls += 1;
        return null;
      },
      async put() {
        r2Calls += 1;
        return null;
      },
    };

    const res = await app.request(
      '/api/preview',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...SAMPLE_REQUEST, stylingState: 'natural' }),
      },
      { DB: dbWithSpy, TEMP_PHOTOS: r2WithSpy, DAILY_FREE_PREVIEWS: '1', HAIR_PROVIDER: 'mock' },
    );
    expect(res.status).toBe(200);
    const body = await res.json<{ cacheHit?: boolean }>();
    expect(body.cacheHit).toBe(false);
    expect(prepareCalls).toBe(0);
    expect(r2Calls).toBe(0);
  });
});
