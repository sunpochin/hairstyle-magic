import { describe, expect, it } from 'vitest';
import { analyzeFaceLandmarks, type LandmarkPoint } from '../src/lib/faceGeometry';

function makeBaseLandmarks(): LandmarkPoint[] {
  const pts: LandmarkPoint[] = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5 }));
  // Balanced oval defaults: cheekWidth = 0.40, rawLength = 0.46 -> full ~ 0.543 (L/W ~ 1.36)
  pts[10] = { x: 0.5, y: 0.27 };
  pts[152] = { x: 0.5, y: 0.73 };
  pts[234] = { x: 0.3, y: 0.5 };
  pts[454] = { x: 0.7, y: 0.5 };
  pts[54] = { x: 0.33, y: 0.32 };
  pts[284] = { x: 0.67, y: 0.32 };
  pts[172] = { x: 0.345, y: 0.66 };
  pts[397] = { x: 0.655, y: 0.66 };
  pts[33] = { x: 0.4, y: 0.42 };
  pts[263] = { x: 0.6, y: 0.42 };
  pts[1] = { x: 0.5, y: 0.54 };
  return pts;
}

describe('analyzeFaceLandmarks', () => {
  it('returns null when landmark array is incomplete', () => {
    expect(analyzeFaceLandmarks([])).toBeNull();
    expect(analyzeFaceLandmarks([{ x: 0.5, y: 0.5 }])).toBeNull();
  });

  it('classifies all six face shapes cleanly', () => {
    const oval = analyzeFaceLandmarks(makeBaseLandmarks());
    expect(oval?.faceShape).toBe('oval');
    expect(oval?.confidence).toBe('high');
    expect(oval?.poseWarnings).toHaveLength(0);

    const oblongPts = makeBaseLandmarks();
    oblongPts[10] = { x: 0.5, y: 0.18 };
    oblongPts[152] = { x: 0.5, y: 0.78 };
    expect(analyzeFaceLandmarks(oblongPts)?.faceShape).toBe('oblong');

    const roundPts = makeBaseLandmarks();
    roundPts[10] = { x: 0.5, y: 0.33 };
    roundPts[152] = { x: 0.5, y: 0.72 };
    roundPts[172] = { x: 0.36, y: 0.66 };
    roundPts[397] = { x: 0.64, y: 0.66 };
    expect(analyzeFaceLandmarks(roundPts)?.faceShape).toBe('round');

    const squarePts = makeBaseLandmarks();
    squarePts[172] = { x: 0.32, y: 0.66 };
    squarePts[397] = { x: 0.68, y: 0.66 };
    expect(analyzeFaceLandmarks(squarePts)?.faceShape).toBe('square');

    const heartPts = makeBaseLandmarks();
    heartPts[54] = { x: 0.31, y: 0.32 };
    heartPts[284] = { x: 0.69, y: 0.32 };
    heartPts[172] = { x: 0.37, y: 0.66 };
    heartPts[397] = { x: 0.63, y: 0.66 };
    expect(analyzeFaceLandmarks(heartPts)?.faceShape).toBe('heart');

    const diamondPts = makeBaseLandmarks();
    diamondPts[54] = { x: 0.36, y: 0.32 };
    diamondPts[284] = { x: 0.64, y: 0.32 };
    diamondPts[172] = { x: 0.37, y: 0.66 };
    diamondPts[397] = { x: 0.63, y: 0.66 };
    expect(analyzeFaceLandmarks(diamondPts)?.faceShape).toBe('diamond');
  });

  it('flags tilted roll and side yaw poses with medium/low confidence', () => {
    const tilted = makeBaseLandmarks();
    tilted[33] = { x: 0.4, y: 0.38 };
    tilted[263] = { x: 0.6, y: 0.46 };
    const tiltedRes = analyzeFaceLandmarks(tilted);
    expect(Math.abs(tiltedRes?.rollDegrees ?? 0)).toBeGreaterThan(12);
    expect(tiltedRes?.confidence).toBe('medium');
    expect(tiltedRes?.poseWarnings).toHaveLength(1);

    tilted[1] = { x: 0.62, y: 0.54 };
    const bothRes = analyzeFaceLandmarks(tilted);
    expect(bothRes?.confidence).toBe('low');
    expect(bothRes?.poseWarnings).toHaveLength(2);
  });
});
