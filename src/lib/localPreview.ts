import type { HairstyleSpec, Locale, PreviewResponse, StylingState } from '../../shared/types';

/**
 * Produces a lightweight inline SVG silhouette so contributors and visitors
 * can explore the full flow without uploading a personal photo.
 */
export function buildSamplePortraitDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" width="640" height="800">
  <defs>
    <linearGradient id="studio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
  </defs>
  <rect width="640" height="800" fill="url(#studio)"/>
  <circle cx="320" cy="310" r="145" fill="#94a3b8" opacity="0.45"/>
  <path d="M188 292c10-96 64-152 132-152s122 56 132 152c-20-32-60-48-132-48s-112 16-132 48Z" fill="#475569"/>
  <circle cx="275" cy="325" r="9" fill="#334155"/>
  <circle cx="365" cy="325" r="9" fill="#334155"/>
  <path d="M282 385c18 14 58 14 76 0" stroke="#334155" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M175 610c22-96 86-138 145-138s123 42 145 138" fill="#64748b"/>
  <rect x="44" y="44" width="180" height="36" rx="18" fill="#0f172a" opacity="0.78"/>
  <text x="134" y="67" text-anchor="middle" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="13" font-weight="700">SAMPLE SILHOUETTE</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Resizes an uploaded photo locally on Canvas before sending to the Worker,
 * keeping uploads fast and avoiding heavy image manipulation inside Workers CPU limits.
 */
export async function compressPhotoLocally(file: File, maxDimension = 1024): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
    const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize browser Canvas context.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    return canvas.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode the selected image.'));
    img.src = src;
  });
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Fallback preview used only when contributors run `npm run dev` without
 * launching the local Cloudflare Worker (`npm run dev:full`).
 */
export function buildClientFallbackPreview(
  hairstyle: HairstyleSpec,
  stylingState: StylingState,
  locale: Locale,
  isReferenceMode = false,
): PreviewResponse {
  const label = escapeXml(hairstyle.name[locale]);
  const state = escapeXml(stylingState.toUpperCase());
  const badgeText = isReferenceMode
    ? 'REFERENCE UI DEMO · NO WORKER'
    : 'LOCAL UI DEMO · NO WORKER';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" width="640" height="800">
  <rect width="640" height="800" fill="#0f172a"/>
  <circle cx="320" cy="310" r="145" fill="#334155" opacity="0.55"/>
  <path d="M180 300c12-105 68-165 140-165s128 60 140 165c-24-44-68-70-140-70s-116 26-140 70Z" fill="#38bdf8"/>
  <circle cx="275" cy="325" r="9" fill="#f8fafc"/>
  <circle cx="365" cy="325" r="9" fill="#f8fafc"/>
  <path d="M282 385c18 14 58 14 76 0" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M175 610c22-96 86-138 145-138s123 42 145 138" fill="#1e293b" stroke="#475569" stroke-width="4"/>
  <rect x="44" y="44" width="252" height="36" rx="18" fill="#f59e0b" opacity="0.2" stroke="#fbbf24"/>
  <text x="170" y="67" text-anchor="middle" fill="#fde68a" font-family="system-ui,sans-serif" font-size="13" font-weight="700">${badgeText}</text>
  <rect x="44" y="646" width="552" height="110" rx="20" fill="#020617" opacity="0.88" stroke="#334155"/>
  <text x="320" y="692" text-anchor="middle" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="27" font-weight="700">${label}</text>
  <text x="320" y="726" text-anchor="middle" fill="#38bdf8" font-family="system-ui,sans-serif" font-size="15" font-weight="600">${state} · Run npm run dev:full for Worker API</text>
</svg>`;

  return {
    provider: 'mock-ui-fallback',
    isMock: true,
    imageDataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    hairstyleId: hairstyle.id,
    resolution: '0.5K',
    stylingState,
    identityCheckStatus: 'skipped_mock',
    salonCard: {
      hairstyleId: hairstyle.id,
      hairstyleName: hairstyle.name,
      summary: hairstyle.tagline,
      instructions: hairstyle.salon,
      tailoredWarnings: hairstyle.sideVolumeWarning ? [hairstyle.sideVolumeWarning] : [],
      estimatedDailyMinutes: hairstyle.minDailyMinutes,
      generatedBy: isReferenceMode ? 'reference-photo' : 'catalog',
    },
  };
}
