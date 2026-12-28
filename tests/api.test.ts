import { describe, expect, it } from 'vitest';
import { app } from '../worker/index';

const SAMPLE_PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('Worker API', () => {
  it('reports ok health and mock mode by default', async () => {
    const res = await app.request('/api/health', {}, {});
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      status: 'ok',
      provider: 'mock',
      mockMode: true,
    });
  });

  it('returns the hairstyle catalog', async () => {
    const res = await app.request('/api/hairstyles', {}, {});
    expect(res.status).toBe(200);
    const body = await res.json<{ hairstyles: readonly unknown[] }>();
    expect(body.hairstyles.length).toBeGreaterThanOrEqual(6);
  });

  it('rejects invalid recommend payloads with 400', async () => {
    const res = await app.request(
      '/api/recommend',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ faceShape: 'triangle' }),
      },
      {},
    );
    expect(res.status).toBe(400);
  });

  it('generates a mock preview and salon card without API keys', async () => {
    const res = await app.request(
      '/api/preview',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          photoDataUrl: SAMPLE_PHOTO,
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
          stylingState: 'natural',
          locale: 'en',
        }),
      },
      {},
    );
    expect(res.status).toBe(200);
    const body = await res.json<{
      provider: string;
      isMock: boolean;
      imageDataUrl: string;
      salonCard: { hairstyleId: string };
    }>();
    expect(body.provider).toBe('mock');
    expect(body.isMock).toBe(true);
    expect(body.imageDataUrl.startsWith('data:image/svg+xml;')).toBe(true);
    expect(body.salonCard.hairstyleId).toBe('korean-textured-crop');
  });

  it('returns 404 for unknown hairstyle ids', async () => {
    const res = await app.request(
      '/api/preview',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          photoDataUrl: SAMPLE_PHOTO,
          hairstyleId: 'non-existent-cut',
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
        }),
      },
      {},
    );
    expect(res.status).toBe(404);
  });

  it('supports reference photo upload mode and rejects missing reference photo with 400', async () => {
    const missingRefRes = await app.request(
      '/api/preview',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          photoDataUrl: SAMPLE_PHOTO,
          hairstyleId: 'custom-reference',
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
        }),
      },
      {},
    );
    expect(missingRefRes.status).toBe(400);

    const okRefRes = await app.request(
      '/api/preview',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          photoDataUrl: SAMPLE_PHOTO,
          referencePhotoDataUrl: SAMPLE_PHOTO,
          hairstyleId: 'custom-reference',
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
        }),
      },
      {},
    );
    expect(okRefRes.status).toBe(200);
    const body = await okRefRes.json<{
      salonCard: { hairstyleId: string; generatedBy: string };
    }>();
    expect(body.salonCard.hairstyleId).toBe('custom-reference');
    expect(body.salonCard.generatedBy).toBe('reference-photo');
  });
});
