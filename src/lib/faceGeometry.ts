import type { FaceShape, LocalizedText } from '../../shared/types';

export interface LandmarkPoint {
  readonly x: number;
  readonly y: number;
  readonly z?: number;
}

export type FaceConfidence = 'high' | 'medium' | 'low';

export interface FaceRatios {
  readonly lengthToWidth: number;
  readonly jawToCheek: number;
  readonly foreheadToCheek: number;
}

export interface FaceAnalysisResult {
  readonly faceShape: FaceShape;
  readonly confidence: FaceConfidence;
  readonly ratios: FaceRatios;
  readonly poseWarnings: readonly LocalizedText[];
  readonly rollDegrees: number;
  readonly yawRatio: number;
}

// Standard MediaPipe 468-point FaceMesh indices
const IDX_FOREHEAD_TOP = 10;
const IDX_CHIN = 152;
const IDX_LEFT_CHEEK = 234;
const IDX_RIGHT_CHEEK = 454;
const IDX_LEFT_TEMPLE = 54;
const IDX_RIGHT_TEMPLE = 284;
const IDX_LEFT_JAW = 172;
const IDX_RIGHT_JAW = 397;
const IDX_LEFT_EYE_OUTER = 33;
const IDX_RIGHT_EYE_OUTER = 263;
const IDX_NOSE_TIP = 1;
const MIN_LANDMARKS = 468;

function dist2D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Classifies face proportions and camera pose warnings purely from MediaPipe
 * 2D/3D face landmarks so unit tests run in Node without WebGL/WASM.
 */
export function analyzeFaceLandmarks(
  landmarks: readonly LandmarkPoint[],
): FaceAnalysisResult | null {
  if (landmarks.length < MIN_LANDMARKS) return null;

  const foreheadTop = landmarks[IDX_FOREHEAD_TOP];
  const chin = landmarks[IDX_CHIN];
  const leftCheek = landmarks[IDX_LEFT_CHEEK];
  const rightCheek = landmarks[IDX_RIGHT_CHEEK];
  const leftTemple = landmarks[IDX_LEFT_TEMPLE];
  const rightTemple = landmarks[IDX_RIGHT_TEMPLE];
  const leftJaw = landmarks[IDX_LEFT_JAW];
  const rightJaw = landmarks[IDX_RIGHT_JAW];
  const leftEye = landmarks[IDX_LEFT_EYE_OUTER];
  const rightEye = landmarks[IDX_RIGHT_EYE_OUTER];
  const noseTip = landmarks[IDX_NOSE_TIP];

  if (
    !foreheadTop ||
    !chin ||
    !leftCheek ||
    !rightCheek ||
    !leftTemple ||
    !rightTemple ||
    !leftJaw ||
    !rightJaw ||
    !leftEye ||
    !rightEye ||
    !noseTip
  ) {
    return null;
  }

  const cheekWidth = dist2D(leftCheek, rightCheek);
  if (cheekWidth <= 0.001) return null;

  // MediaPipe landmark 10 sits near the upper forehead skin boundary rather than
  // the true hairline, so scale by ~1.18 to approximate full cranial length.
  const rawLength = dist2D(foreheadTop, chin);
  const fullFaceLength = rawLength * 1.18;
  const foreheadWidth = dist2D(leftTemple, rightTemple);
  const jawWidth = dist2D(leftJaw, rightJaw);

  const lengthToWidth = Number((fullFaceLength / cheekWidth).toFixed(2));
  const jawToCheek = Number((jawWidth / cheekWidth).toFixed(2));
  const foreheadToCheek = Number((foreheadWidth / cheekWidth).toFixed(2));

  // Pose checks: roll from outer eye corners, yaw from nose-to-cheek asymmetry
  const rollRadians = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
  const rollDegrees = Number(((rollRadians * 180) / Math.PI).toFixed(1));

  const leftSpan = Math.max(0.001, dist2D(noseTip, leftCheek));
  const rightSpan = Math.max(0.001, dist2D(noseTip, rightCheek));
  const yawRatio = Number((leftSpan / rightSpan).toFixed(2));

  const poseWarnings: LocalizedText[] = [];
  if (Math.abs(rollDegrees) > 12) {
    poseWarnings.push({
      en: `Head tilted (${rollDegrees}°). Keep level for a cleaner preview.`,
      'zh-TW': `頭部歪斜約 ${rollDegrees}°，建議保持水平拍正以獲得更準預覽。`,
    });
  }
  if (yawRatio < 0.65 || yawRatio > 1.54) {
    poseWarnings.push({
      en: 'Head turned slightly sideways — face the camera straight on for best results.',
      'zh-TW': '臉部略微側轉，建議正對鏡頭拍攝，臉型偵測與生圖會更準確。',
    });
  }

  const faceShape = classifyFaceShape({ lengthToWidth, jawToCheek, foreheadToCheek });
  const confidence: FaceConfidence =
    poseWarnings.length >= 2 ? 'low' : poseWarnings.length === 1 ? 'medium' : 'high';

  return {
    faceShape,
    confidence,
    ratios: { lengthToWidth, jawToCheek, foreheadToCheek },
    poseWarnings,
    rollDegrees,
    yawRatio,
  };
}

function classifyFaceShape(ratios: FaceRatios): FaceShape {
  const { lengthToWidth, jawToCheek, foreheadToCheek } = ratios;

  if (lengthToWidth >= 1.52) {
    return 'oblong';
  }
  if (foreheadToCheek >= 0.88 && jawToCheek <= 0.72) {
    return 'heart';
  }
  if (foreheadToCheek <= 0.80 && jawToCheek <= 0.74) {
    return 'diamond';
  }
  if (lengthToWidth <= 1.24 && jawToCheek < 0.83) {
    return 'round';
  }
  if (jawToCheek >= 0.85 && lengthToWidth <= 1.42) {
    return 'square';
  }
  return 'oval';
}
