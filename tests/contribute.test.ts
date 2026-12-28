import { describe, expect, it } from 'vitest';
import {
  CONTRIBUTE_TRACKS,
  CONTRIBUTING_URL,
  GOOD_FIRST_ISSUES_URL,
  LIVE_CAPABILITIES,
  REPO_URL,
} from '../shared/contribute';

describe('contribute showcase metadata', () => {
  it('provides unique bilingual tracks linking to real repository targets', () => {
    const ids = new Set(CONTRIBUTE_TRACKS.map((track) => track.id));
    expect(ids.size).toBe(CONTRIBUTE_TRACKS.length);
    expect(CONTRIBUTE_TRACKS.length).toBeGreaterThanOrEqual(5);

    const ctaNamesEn = new Set(CONTRIBUTE_TRACKS.map((track) => track.ctaLabel.en));
    const ctaNamesZh = new Set(CONTRIBUTE_TRACKS.map((track) => track.ctaLabel['zh-TW']));
    expect(ctaNamesEn.size).toBe(CONTRIBUTE_TRACKS.length);
    expect(ctaNamesZh.size).toBe(CONTRIBUTE_TRACKS.length);

    for (const track of CONTRIBUTE_TRACKS) {
      expect(track.url.startsWith(REPO_URL)).toBe(true);
      expect(track.title.en.trim().length).toBeGreaterThan(0);
      expect(track.title['zh-TW'].trim().length).toBeGreaterThan(0);
      expect(track.description.en.trim().length).toBeGreaterThan(0);
      expect(track.description['zh-TW'].trim().length).toBeGreaterThan(0);
    }

    expect(CONTRIBUTING_URL.startsWith(REPO_URL)).toBe(true);
    expect(GOOD_FIRST_ISSUES_URL.startsWith(REPO_URL)).toBe(true);
    expect(LIVE_CAPABILITIES.length).toBeGreaterThanOrEqual(3);
  });
});
