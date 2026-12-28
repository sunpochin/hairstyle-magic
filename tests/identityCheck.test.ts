import { describe, expect, it } from 'vitest';
import type { LandmarkPoint } from '../src/lib/faceGeometry';
import { compareFacialLandmarks } from '../src/lib/identityCheck';

function makeSymmetricFace(overrides: Partial<Record<number, LandmarkPoint>> = {}): LandmarkPoint[] {
  const points: LandmarkPoint[] = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5 }));

  // Outer eyes: inter-ocular distance = 0.24
  points[33] = { x: 0.38, y: 0.42 };
  points[263] = { x: 0.62, y: 0.42 };
  // Eye apertures
  points[159] = { x: 0.41, y: 0.405 };
  points[145] = { x: 0.41, y: 0.435 };
  points[386] = { x: 0.59, y: 0.405 };
  points[374] = { x: 0.59, y: 0.435 };
  // Cheeks & jaw
  points[234] = { x: 0.30, y: 0.50 };
  points[454] = { x: 0.70, y: 0.50 };
  points[172] = { x: 0.34, y: 0.68 };
  points[397] = { x: 0.66, y: 0.68 };
  // Forehead & chin
  points[10] = { x: 0.50, y: 0.22 };
  points[152] = { x: 0.50, y: 0.78 };
  // Nose
  points[168] = { x: 0.50, y: 0.42 };
  points[1] = { x: 0.50, y: 0.55 };
  points[129] = { x: 0.46, y: 0.56 };
  points[358] = { x: 0.54, y: 0.56 };
  // Mouth
  points[61] = { x: 0.43, y: 0.65 };
  points[291] = { x: 0.57, y: 0.65 };

  for (const [indexStr, pt] of Object.entries(overrides)) {
    const idx = Number(indexStr);
    if (pt && Number.isInteger(idx)) {
      points[idx] = pt;
    }
  }
  return points;
}

describe('compareFacialLandmarks', () => {
  it('returns aligned when proportions remain scale-invariantly consistent', () => {
    const before = makeSymmetricFace();
    // Uniformly scaled and shifted face (e.g., slightly zoomed crop) should still align
    const after = before.map((pt) => ({
      x: pt.x * 1.1 - 0.04,
      y: pt.y * 1.1 - 0.03,
    }));

    const report = compareFacialLandmarks(before, after);
    expect(report.status).toBe('aligned');
    expect(report.meanDriftPercent).toBe(0);
    expect(report.flaggedFeatures).toHaveLength(0);
  });

  it('flags slight_drift for subtle proportion changes', () => {
    const before = makeSymmetricFace();
    // Narrow jawline by ~12% without changing other landmarks
    const after = makeSymmetricFace({
      172: { x: 0.36, y: 0.68 },
      397: { x: 0.64, y: 0.68 },
    });

    const report = compareFacialLandmarks(before, after);
    expect(report.status).toBe('slight_drift');
    expect(report.flaggedFeatures).toContain('jawline');
  });

  it('flags significant_drift when jawline is heavily slimmed or face swapped', () => {
    const before = makeSymmetricFace();
    // Slim jaw & cheeks strongly (anti-cheat beauty filter catch)
    const after = makeSymmetricFace({
      172: { x: 0.41, y: 0.68 },
      397: { x: 0.59, y: 0.68 },
      234: { x: 0.35, y: 0.50 },
      454: { x: 0.65, y: 0.50 },
    });

    const report = compareFacialLandmarks(before, after);
    expect(report.status).toBe('significant_drift');
    expect(report.flaggedFeatures).toContain('jawline');
    expect(report.flaggedFeatures).toContain('face_width');
  });

  it('returns unavailable when landmark arrays are incomplete', () => {
    const report = compareFacialLandmarks([{ x: 0.5, y: 0.5 }], makeSymmetricFace());
    expect(report.status).toBe('unavailable');
    expect(report.meanDriftPercent).toBeNull();
  });
});
