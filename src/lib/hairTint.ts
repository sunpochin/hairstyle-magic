import type { ImageSegmenter } from '@mediapipe/tasks-vision';
import type { LocalizedText } from '../../shared/types';

const TASKS_VISION_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const SELFIE_MULTICLASS_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite';
const DEFAULT_HAIR_CATEGORY_INDEX = 1;
const MASK_CONFIDENCE_THRESHOLD = 0.15;

export type HairTintId =
  | 'espresso'
  | 'ash-brown'
  | 'smoky-grey'
  | 'deep-burgundy'
  | 'warm-chestnut';

export interface HairTintPreset {
  readonly id: HairTintId;
  readonly label: LocalizedText;
  readonly swatchHex: string;
  readonly rgb: readonly [number, number, number];
}

export const HAIR_TINT_PRESETS: readonly HairTintPreset[] = [
  {
    id: 'espresso',
    label: { en: 'Espresso', 'zh-TW': '深濃縮咖' },
    swatchHex: '#332219',
    rgb: [51, 34, 25],
  },
  {
    id: 'ash-brown',
    label: { en: 'Ash Brown', 'zh-TW': '霧感亞麻棕' },
    swatchHex: '#6c5c50',
    rgb: [108, 92, 80],
  },
  {
    id: 'smoky-grey',
    label: { en: 'Smoky Grey', 'zh-TW': '霧霾煙灰' },
    swatchHex: '#6d7480',
    rgb: [109, 116, 128],
  },
  {
    id: 'deep-burgundy',
    label: { en: 'Deep Burgundy', 'zh-TW': '低調酒紅棕' },
    swatchHex: '#63212d',
    rgb: [99, 33, 45],
  },
  {
    id: 'warm-chestnut',
    label: { en: 'Warm Chestnut', 'zh-TW': '暖栗子棕' },
    swatchHex: '#7f4929',
    rgb: [127, 73, 41],
  },
];

export type HairSegmentationResult =
  | {
      readonly ok: true;
      readonly mask: Float32Array;
      readonly width: number;
      readonly height: number;
    }
  | {
      readonly ok: false;
      readonly reason: 'no_hair' | 'unavailable';
    };

let segmenterPromise: Promise<ImageSegmenter> | null = null;

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function sampleMaskBilinear(
  mask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  normX: number,
  normY: number,
): number {
  const fx = clampUnit(normX) * Math.max(0, maskWidth - 1);
  const fy = clampUnit(normY) * Math.max(0, maskHeight - 1);

  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = Math.min(maskWidth - 1, x0 + 1);
  const y1 = Math.min(maskHeight - 1, y0 + 1);

  const tx = fx - x0;
  const ty = fy - y0;

  const v00 = mask[y0 * maskWidth + x0] ?? 0;
  const v10 = mask[y0 * maskWidth + x1] ?? 0;
  const v01 = mask[y1 * maskWidth + x0] ?? 0;
  const v11 = mask[y1 * maskWidth + x1] ?? 0;

  const top = v00 + (v10 - v00) * tx;
  const bottom = v01 + (v11 - v01) * tx;
  return top + (bottom - top) * ty;
}

/**
 * Pure RGBA pixel blender for unit testing in Node and fast Canvas rendering.
 * Preserves hair highlights and strand texture by modulating target tint RGB
 * with each pixel's relative luminance instead of flat-painting over strands.
 */
export function applyHairTintToImageData(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  hairMask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  preset: HairTintPreset,
  intensity = 0.65,
): Uint8ClampedArray {
  const output = new Uint8ClampedArray(pixels);
  if (width <= 0 || height <= 0 || maskWidth <= 0 || maskHeight <= 0) {
    return output;
  }

  const strength = clampUnit(intensity);
  if (strength <= 0) {
    return output;
  }

  const [tintR, tintG, tintB] = preset.rgb;

  for (let y = 0; y < height; y++) {
    const normY = height === 1 ? 0 : y / (height - 1);
    for (let x = 0; x < width; x++) {
      const normX = width === 1 ? 0 : x / (width - 1);
      const confidence = sampleMaskBilinear(hairMask, maskWidth, maskHeight, normX, normY);
      if (confidence < MASK_CONFIDENCE_THRESHOLD) {
        continue;
      }

      const idx = (y * width + x) * 4;
      const r = pixels[idx] ?? 0;
      const g = pixels[idx + 1] ?? 0;
      const b = pixels[idx + 2] ?? 0;

      // Preserve strand highlights and deep shadows via normalized luminance
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const shadeScale = 0.42 + luminance * 1.16;
      const highlightLift = Math.pow(luminance, 2.2) * 58;

      const targetR = clampByte(tintR * shadeScale + highlightLift);
      const targetG = clampByte(tintG * shadeScale + highlightLift);
      const targetB = clampByte(tintB * shadeScale + highlightLift);

      const alpha = clampUnit(((confidence - MASK_CONFIDENCE_THRESHOLD) / (1 - MASK_CONFIDENCE_THRESHOLD)) * strength);
      output[idx] = clampByte(r + (targetR - r) * alpha);
      output[idx + 1] = clampByte(g + (targetG - g) * alpha);
      output[idx + 2] = clampByte(b + (targetB - b) * alpha);
    }
  }

  return output;
}

async function getImageSegmenter(): Promise<ImageSegmenter> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await import('@mediapipe/tasks-vision');
      const fileset = await vision.FilesetResolver.forVisionTasks(TASKS_VISION_WASM_URL);
      return vision.ImageSegmenter.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: SELFIE_MULTICLASS_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        outputConfidenceMasks: true,
        outputCategoryMask: false,
      });
    })().catch((err: unknown) => {
      segmenterPromise = null;
      throw err;
    });
  }
  return segmenterPromise;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for hair segmentation.'));
    img.src = src;
  });
}

/**
 * Runs MediaPipe selfie_multiclass_256x256 ImageSegmenter in the browser
 * and returns a detached Float32Array hair confidence mask.
 */
export async function segmentHairFromDataUrl(
  dataUrl: string,
): Promise<HairSegmentationResult> {
  try {
    const [segmenter, img] = await Promise.all([getImageSegmenter(), loadImageElement(dataUrl)]);
    const labels = segmenter.getLabels();
    const hairIdx = labels.findIndex((label) => label.toLowerCase().includes('hair'));
    const maskIndex = hairIdx >= 0 ? hairIdx : DEFAULT_HAIR_CATEGORY_INDEX;

    const result = segmenter.segment(img);
    try {
      const mask = result.confidenceMasks?.[maskIndex];
      if (!mask) {
        return { ok: false, reason: 'no_hair' };
      }

      // Copy before closing MediaPipe result so underlying WebGL/WASM buffers are freed safely
      const copiedMask = new Float32Array(mask.getAsFloat32Array());
      let hasHairPixels = false;
      for (let i = 0; i < copiedMask.length; i++) {
        if ((copiedMask[i] ?? 0) >= MASK_CONFIDENCE_THRESHOLD) {
          hasHairPixels = true;
          break;
        }
      }

      if (!hasHairPixels) {
        return { ok: false, reason: 'no_hair' };
      }

      return {
        ok: true,
        mask: copiedMask,
        width: mask.width,
        height: mask.height,
      };
    } finally {
      result.close();
    }
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

/**
 * Composites a tinted hair preview purely on a local browser Canvas.
 */
export async function renderTintedHairDataUrl(
  dataUrl: string,
  mask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  preset: HairTintPreset,
  intensity: number,
): Promise<string> {
  const img = await loadImageElement(dataUrl);
  const width = Math.max(1, img.naturalWidth || img.width);
  const height = Math.max(1, img.naturalHeight || img.height);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize Canvas 2D context.');
  }

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const tinted = applyHairTintToImageData(
    imageData.data,
    width,
    height,
    mask,
    maskWidth,
    maskHeight,
    preset,
    intensity,
  );
  imageData.data.set(tinted);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.9);
}
