import { describe, expect, it } from 'vitest';
import { recommendHairstyles } from '../shared/recommender';

describe('recommendHairstyles', () => {
  it('returns the requested limit sorted by descending score', () => {
    const recs = recommendHairstyles({
      faceShape: 'oval',
      texture: 'medium',
      density: 'medium',
      curl: 'straight',
      dailyMinutes: 0,
      goal: 'safe',
    });

    expect(recs).toHaveLength(3);
    expect(recs[0]?.score).toBeGreaterThanOrEqual(recs[1]?.score ?? 0);
    expect(recs[1]?.score).toBeGreaterThanOrEqual(recs[2]?.score ?? 0);
  });

  it('penalizes high-maintenance styles when dailyMinutes is 0', () => {
    const recs = recommendHairstyles(
      {
        faceShape: 'oval',
        texture: 'medium',
        density: 'medium',
        curl: 'straight',
        dailyMinutes: 0,
        goal: 'safe',
      },
      undefined,
      6,
    );

    const crop = recs.find((r) => r.hairstyle.id === 'korean-textured-crop');
    const wolf = recs.find((r) => r.hairstyle.id === 'modern-wolf-mullet');
    expect(crop).toBeDefined();
    expect(wolf).toBeDefined();
    expect((crop?.score ?? 0) > (wolf?.score ?? 0)).toBe(true);
    expect(wolf?.warnings.length).toBeGreaterThan(0);
  });

  it('adds side-volume warnings for coarse hair when available', () => {
    const recs = recommendHairstyles(
      {
        faceShape: 'oval',
        texture: 'coarse',
        density: 'thick',
        curl: 'straight',
        dailyMinutes: 3,
        goal: 'safe',
      },
      undefined,
      6,
    );

    const crop = recs.find((r) => r.hairstyle.id === 'korean-textured-crop');
    expect(crop?.warnings.some((w) => w.en.includes('down-perm'))).toBe(true);
  });
});
