import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import type { LandmarkPoint } from './faceGeometry';

const TASKS_VISION_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

export type LandmarkDetectionResult =
  | { readonly ok: true; readonly landmarks: readonly LandmarkPoint[] }
  | { readonly ok: false; readonly reason: 'no_face' | 'unavailable' };

async function getFaceLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await import('@mediapipe/tasks-vision');
      const fileset = await vision.FilesetResolver.forVisionTasks(TASKS_VISION_WASM_URL);
      return vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        numFaces: 1,
      });
    })().catch((err: unknown) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for landmark detection.'));
    img.src = src;
  });
}

/**
 * Runs Google MediaPipe FaceLandmarker purely in the browser.
 * Handles WebGL/WASM/network failures gracefully without crashing the UI.
 */
export async function detectFaceLandmarksFromDataUrl(
  dataUrl: string,
): Promise<LandmarkDetectionResult> {
  try {
    const [landmarker, img] = await Promise.all([getFaceLandmarker(), loadImageElement(dataUrl)]);
    const detected = landmarker.detect(img);
    const firstFace = detected.faceLandmarks[0];
    if (!firstFace || firstFace.length === 0) {
      return { ok: false, reason: 'no_face' };
    }
    return {
      ok: true,
      landmarks: firstFace.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z })),
    };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
