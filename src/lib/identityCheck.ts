import type { ClientIdentityStatus, LocalizedText } from '../../shared/types';
import type { LandmarkPoint } from './faceGeometry';
import { detectFaceLandmarksFromDataUrl } from './mediapipe';

// MediaPipe 468-point FaceMesh indices for scale-invariant identity checks
const IDX_FOREHEAD_TOP = 10;
const IDX_CHIN = 152;
const IDX_LEFT_CHEEK = 234;
const IDX_RIGHT_CHEEK = 454;
const IDX_LEFT_JAW = 172;
const IDX_RIGHT_JAW = 397;
const IDX_LEFT_EYE_OUTER = 33;
const IDX_RIGHT_EYE_OUTER = 263;
const IDX_LEFT_EYE_TOP = 159;
const IDX_LEFT_EYE_BOTTOM = 145;
const IDX_RIGHT_EYE_TOP = 386;
const IDX_RIGHT_EYE_BOTTOM = 374;
const IDX_NOSE_BRIDGE = 168;
const IDX_NOSE_TIP = 1;
const IDX_NOSE_LEFT = 129;
const IDX_NOSE_RIGHT = 358;
const IDX_MOUTH_LEFT = 61;
const IDX_MOUTH_RIGHT = 291;
const MIN_LANDMARKS = 468;

export type IdentityFeatureFlag =
  | 'jawline'
  | 'face_width'
  | 'eye_size'
  | 'nose_shape'
  | 'mouth_shape'
  | 'face_length';

export interface IdentityDriftReport {
  readonly status: ClientIdentityStatus;
  readonly meanDriftPercent: number | null;
  readonly maxDriftPercent: number | null;
  readonly flaggedFeatures: readonly IdentityFeatureFlag[];
  readonly message: LocalizedText;
}

interface FacialRatioVector {
  readonly cheekToEyes: number;
  readonly jawToEyes: number;
  readonly faceLengthToEyes: number;
  readonly eyeApertureToEyes: number;
  readonly noseLengthToEyes: number;
  readonly noseWidthToEyes: number;
  readonly mouthWidthToEyes: number;
}

function dist2D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function extractFacialRatios(landmarks: readonly LandmarkPoint[]): FacialRatioVector | null {
  if (landmarks.length < MIN_LANDMARKS) return null;

  const leftEye = landmarks[IDX_LEFT_EYE_OUTER];
  const rightEye = landmarks[IDX_RIGHT_EYE_OUTER];
  const leftCheek = landmarks[IDX_LEFT_CHEEK];
  const rightCheek = landmarks[IDX_RIGHT_CHEEK];
  const leftJaw = landmarks[IDX_LEFT_JAW];
  const rightJaw = landmarks[IDX_RIGHT_JAW];
  const forehead = landmarks[IDX_FOREHEAD_TOP];
  const chin = landmarks[IDX_CHIN];
  const leftEyeTop = landmarks[IDX_LEFT_EYE_TOP];
  const leftEyeBottom = landmarks[IDX_LEFT_EYE_BOTTOM];
  const rightEyeTop = landmarks[IDX_RIGHT_EYE_TOP];
  const rightEyeBottom = landmarks[IDX_RIGHT_EYE_BOTTOM];
  const noseBridge = landmarks[IDX_NOSE_BRIDGE];
  const noseTip = landmarks[IDX_NOSE_TIP];
  const noseLeft = landmarks[IDX_NOSE_LEFT];
  const noseRight = landmarks[IDX_NOSE_RIGHT];
  const mouthLeft = landmarks[IDX_MOUTH_LEFT];
  const mouthRight = landmarks[IDX_MOUTH_RIGHT];

  if (
    !leftEye ||
    !rightEye ||
    !leftCheek ||
    !rightCheek ||
    !leftJaw ||
    !rightJaw ||
    !forehead ||
    !chin ||
    !leftEyeTop ||
    !leftEyeBottom ||
    !rightEyeTop ||
    !rightEyeBottom ||
    !noseBridge ||
    !noseTip ||
    !noseLeft ||
    !noseRight ||
    !mouthLeft ||
    !mouthRight
  ) {
    return null;
  }

  // Inter-ocular outer distance anchors scale regardless of crop or resolution
  const interOcular = dist2D(leftEye, rightEye);
  if (interOcular <= 0.001) return null;

  const leftAperture = dist2D(leftEyeTop, leftEyeBottom);
  const rightAperture = dist2D(rightEyeTop, rightEyeBottom);

  return {
    cheekToEyes: dist2D(leftCheek, rightCheek) / interOcular,
    jawToEyes: dist2D(leftJaw, rightJaw) / interOcular,
    faceLengthToEyes: dist2D(forehead, chin) / interOcular,
    eyeApertureToEyes: (leftAperture + rightAperture) / (2 * interOcular),
    noseLengthToEyes: dist2D(noseBridge, noseTip) / interOcular,
    noseWidthToEyes: dist2D(noseLeft, noseRight) / interOcular,
    mouthWidthToEyes: dist2D(mouthLeft, mouthRight) / interOcular,
  };
}

function buildUnavailableReport(): IdentityDriftReport {
  return {
    status: 'unavailable',
    meanDriftPercent: null,
    maxDriftPercent: null,
    flaggedFeatures: [],
    message: {
      en: 'Could not compare facial landmarks automatically in this browser.',
      'zh-TW': '無法在此瀏覽器自動比對前後臉部特徵（離線或模型未載入）。',
    },
  };
}

/**
 * Compares scale-invariant facial landmark ratios between Before and After photos
 * so the client detects hidden jawline slimming, eye enlarging, or face-swapping
 * without sending any biometric vectors to the backend.
 */
export function compareFacialLandmarks(
  beforeLandmarks: readonly LandmarkPoint[],
  afterLandmarks: readonly LandmarkPoint[],
): IdentityDriftReport {
  const before = extractFacialRatios(beforeLandmarks);
  const after = extractFacialRatios(afterLandmarks);

  if (!before || !after) {
    return buildUnavailableReport();
  }

  const comparisons: readonly {
    readonly feature: IdentityFeatureFlag;
    readonly beforeValue: number;
    readonly afterValue: number;
  }[] = [
    { feature: 'face_width', beforeValue: before.cheekToEyes, afterValue: after.cheekToEyes },
    { feature: 'jawline', beforeValue: before.jawToEyes, afterValue: after.jawToEyes },
    { feature: 'face_length', beforeValue: before.faceLengthToEyes, afterValue: after.faceLengthToEyes },
    { feature: 'eye_size', beforeValue: before.eyeApertureToEyes, afterValue: after.eyeApertureToEyes },
    { feature: 'nose_shape', beforeValue: before.noseLengthToEyes, afterValue: after.noseLengthToEyes },
    { feature: 'nose_shape', beforeValue: before.noseWidthToEyes, afterValue: after.noseWidthToEyes },
    { feature: 'mouth_shape', beforeValue: before.mouthWidthToEyes, afterValue: after.mouthWidthToEyes },
  ];

  let totalDrift = 0;
  let maxDrift = 0;
  const flaggedSet = new Set<IdentityFeatureFlag>();

  for (const item of comparisons) {
    const baseline = Math.max(0.01, item.beforeValue);
    const drift = Math.abs(item.afterValue - item.beforeValue) / baseline;
    totalDrift += drift;
    if (drift > maxDrift) {
      maxDrift = drift;
    }
    if (drift > 0.09) {
      flaggedSet.add(item.feature);
    }
  }

  const meanDrift = totalDrift / comparisons.length;
  const meanDriftPercent = Number((meanDrift * 100).toFixed(1));
  const maxDriftPercent = Number((maxDrift * 100).toFixed(1));
  const flaggedFeatures = Array.from(flaggedSet);

  if (meanDrift <= 0.05 && maxDrift <= 0.09) {
    return {
      status: 'aligned',
      meanDriftPercent,
      maxDriftPercent,
      flaggedFeatures,
      message: {
        en: `Identity preserved (${meanDriftPercent}% avg landmark drift).`,
        'zh-TW': `五官比例一致（平均偏移僅 ${meanDriftPercent}%，無偷修臉）。`,
      },
    };
  }

  if (meanDrift <= 0.12 && maxDrift <= 0.18) {
    return {
      status: 'slight_drift',
      meanDriftPercent,
      maxDriftPercent,
      flaggedFeatures,
      message: {
        en: `Slight facial proportion drift (${maxDriftPercent}% max) — check before/after slider closely.`,
        'zh-TW': `偵測到輕微五官比例偏移（最大 ${maxDriftPercent}%），請拖曳對比桿仔細核對。`,
      },
    };
  }

  return {
    status: 'significant_drift',
    meanDriftPercent,
    maxDriftPercent,
    flaggedFeatures,
    message: {
      en: `Warning: significant facial drift (${maxDriftPercent}% max) — AI may have altered your face or jawline.`,
      'zh-TW': `警告：偵測到明顯臉部特徵偏移（最大 ${maxDriftPercent}%），AI 可能偷改了臉型或五官。`,
    },
  };
}

/**
 * Runs client-side MediaPipe FaceLandmarker on Before and After images
 * to verify identity preservation purely inside the user's browser.
 */
export async function verifyPreviewIdentity(
  beforeDataUrl: string,
  afterDataUrl: string,
): Promise<IdentityDriftReport> {
  const [before, after] = await Promise.all([
    detectFaceLandmarksFromDataUrl(beforeDataUrl),
    detectFaceLandmarksFromDataUrl(afterDataUrl),
  ]);

  if (!before.ok || !after.ok) {
    return buildUnavailableReport();
  }

  return compareFacialLandmarks(before.landmarks, after.landmarks);
}
