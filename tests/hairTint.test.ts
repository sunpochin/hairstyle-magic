import { describe, expect, it } from 'vitest';
import { applyHairTintToImageData, HAIR_TINT_PRESETS } from '../src/lib/hairTint';

describe('hairTint pixel blending', () => {
  it('provides 5 natural hair tint presets with valid RGB triplets', () => {
    expect(HAIR_TINT_PRESETS).toHaveLength(5);
    for (const preset of HAIR_TINT_PRESETS) {
      expect(preset.rgb).toHaveLength(3);
      expect(preset.label.en.length).toBeGreaterThan(0);
      expect(preset.label['zh-TW'].length).toBeGreaterThan(0);
    }
  });

  it('tints only masked hair pixels and preserves unmasked skin/background pixels', () => {
    // 2x1 image: pixel 0 is background/skin (mask=0), pixel 1 is hair (mask=0.95)
    const pixels = new Uint8ClampedArray([
      210, 175, 150, 255, // pixel 0: skin
      60, 60, 60, 255, // pixel 1: dark hair
    ]);
    const mask = new Float32Array([0.05, 0.95]);
    const burgundy = HAIR_TINT_PRESETS.find((item) => item.id === 'deep-burgundy');
    expect(burgundy).toBeDefined();
    if (!burgundy) return;

    const tinted = applyHairTintToImageData(pixels, 2, 1, mask, 2, 1, burgundy, 0.75);

    // Unmasked pixel stays completely untouched
    expect(tinted[0]).toBe(210);
    expect(tinted[1]).toBe(175);
    expect(tinted[2]).toBe(150);
    expect(tinted[3]).toBe(255);

    // Masked hair pixel shifts noticeably toward warm burgundy (R > B, R > G)
    expect(tinted[4]).toBeGreaterThan(tinted[5] ?? 0);
    expect(tinted[4]).toBeGreaterThan(tinted[6] ?? 0);
    expect(tinted[7]).toBe(255);
  });

  it('preserves relative luminance contrast between hair highlights and shadows', () => {
    // 2x1 image: pixel 0 is darker strand, pixel 1 is brighter highlight strand, both masked as hair
    const pixels = new Uint8ClampedArray([
      40, 40, 40, 255,
      190, 190, 190, 255,
    ]);
    const mask = new Float32Array([1.0, 1.0]);
    const chestnut = HAIR_TINT_PRESETS.find((item) => item.id === 'warm-chestnut');
    expect(chestnut).toBeDefined();
    if (!chestnut) return;

    const tinted = applyHairTintToImageData(pixels, 2, 1, mask, 2, 1, chestnut, 0.65);

    const shadowSum = (tinted[0] ?? 0) + (tinted[1] ?? 0) + (tinted[2] ?? 0);
    const highlightSum = (tinted[4] ?? 0) + (tinted[5] ?? 0) + (tinted[6] ?? 0);
    expect(highlightSum).toBeGreaterThan(shadowSum);
  });
});
