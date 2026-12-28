import type { SalonCard, StylingState } from '../../shared/types';
import type { HairProvider, ProviderPreviewInput, ProviderPreviewOutput } from './types';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function stateLabel(state: StylingState): string {
  switch (state) {
    case 'natural':
      return 'AIR-DRIED (0 MIN)';
    case 'everyday':
      return 'EVERYDAY (3 MIN)';
    case 'styled':
      return 'STYLED (10 MIN)';
  }
}

/**
 * Zero-cost deterministic provider for local development, CI, and live demos
 * without requiring API keys or GPU infrastructure.
 */
export class MockHairProvider implements HairProvider {
  public readonly name = 'mock';
  public readonly isMock = true;

  public async generatePreview(input: ProviderPreviewInput): Promise<ProviderPreviewOutput> {
    const title = escapeXml(input.hairstyle.name[input.locale]);
    const state = escapeXml(stateLabel(input.stylingState));
    const res = escapeXml(input.resolution);
    const badgeLabel = input.referencePhotoDataUrl ? `REFERENCE CUT · ${res}` : `MOCK PREVIEW · ${res}`;

    // Build a clean preview overlay SVG so the before/after slider works visually
    // with zero external network calls or binary image processing on Workers CPU.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" width="640" height="800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#818cf8"/>
    </linearGradient>
  </defs>
  <rect width="640" height="800" fill="url(#bg)"/>
  <circle cx="320" cy="310" r="145" fill="#334155" opacity="0.55"/>
  <path d="M180 300c12-105 68-165 140-165s128 60 140 165c-24-44-68-70-140-70s-116 26-140 70Z" fill="url(#accent)" opacity="0.92"/>
  <circle cx="275" cy="325" r="9" fill="#e2e8f0"/>
  <circle cx="365" cy="325" r="9" fill="#e2e8f0"/>
  <path d="M282 385c18 14 58 14 76 0" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M175 610c22-96 86-138 145-138s123 42 145 138" fill="#1e293b" stroke="#475569" stroke-width="4"/>
  <rect x="44" y="44" width="220" height="36" rx="18" fill="#0ea5e9" opacity="0.2" stroke="#38bdf8"/>
  <text x="154" y="67" text-anchor="middle" fill="#bae6fd" font-family="system-ui,sans-serif" font-size="14" font-weight="700">${badgeLabel}</text>
  <rect x="44" y="638" width="552" height="118" rx="20" fill="#0f172a" opacity="0.88" stroke="#334155"/>
  <text x="320" y="684" text-anchor="middle" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="28" font-weight="700">${title}</text>
  <text x="320" y="718" text-anchor="middle" fill="#38bdf8" font-family="system-ui,sans-serif" font-size="15" font-weight="600">${state}</text>
  <text x="320" y="742" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="13">Set GEMINI_API_KEY in Cloudflare Worker secrets for real AI editing</text>
</svg>`;

    const imageDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const salonCard: SalonCard = buildStaticSalonCard(input);

    return {
      provider: this.name,
      isMock: true,
      imageDataUrl,
      salonCard,
      identityCheckStatus: 'skipped_mock',
    };
  }
}

export function buildStaticSalonCard(input: ProviderPreviewInput): SalonCard {
  const warnings = input.hairstyle.sideVolumeWarning
    ? [input.hairstyle.sideVolumeWarning]
    : [];

  return {
    hairstyleId: input.hairstyle.id,
    hairstyleName: input.hairstyle.name,
    summary: input.hairstyle.tagline,
    instructions: input.hairstyle.salon,
    tailoredWarnings: warnings,
    estimatedDailyMinutes: input.hairstyle.minDailyMinutes,
    generatedBy: input.referencePhotoDataUrl ? 'reference-photo' : 'catalog',
  };
}
