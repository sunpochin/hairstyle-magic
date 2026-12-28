import { describe, expect, it } from 'vitest';
import { HAIRSTYLES, getHairstyleById } from '../shared/hairstyles';

describe('HAIRSTYLES catalog', () => {
  it('contains unique ids and non-empty bilingual fields', () => {
    const ids = new Set<string>();
    for (const style of HAIRSTYLES) {
      expect(ids.has(style.id)).toBe(false);
      ids.add(style.id);
      expect(style.name.en.trim().length).toBeGreaterThan(0);
      expect(style.name['zh-TW'].trim().length).toBeGreaterThan(0);
      expect(style.promptTemplate.trim().length).toBeGreaterThan(20);
      expect(style.bestFaceShapes.length).toBeGreaterThan(0);
      expect(style.salon.sidesSpec.en.trim().length).toBeGreaterThan(0);
    }
  });

  it('finds styles by id and keeps v1 starter catalog focused on mens cuts', () => {
    expect(HAIRSTYLES.length).toBe(8);
    expect(HAIRSTYLES.every((s) => s.category === 'mens')).toBe(true);
    expect(getHairstyleById('korean-textured-crop')?.tier).toBe('safe');
    expect(getHairstyleById('textured-french-crop')?.minDailyMinutes).toBe(0);
    expect(getHairstyleById('does-not-exist')).toBeUndefined();
  });
});
