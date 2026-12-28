import { HAIRSTYLES } from './hairstyles';
import type {
  HairConstraints,
  HairstyleSpec,
  LocalizedText,
  Recommendation,
} from './types';

/**
 * Deterministic constraint-first recommender ("Listens First").
 * Runs instantaneously with zero API calls so users get honest,
 * explainable suggestions before spending any image-generation budget.
 */
export function recommendHairstyles(
  constraints: HairConstraints,
  catalog: readonly HairstyleSpec[] = HAIRSTYLES,
  limit = 3,
): readonly Recommendation[] {
  const scored = catalog.map((hairstyle) => evaluateStyle(hairstyle, constraints));

  // Sort strictly by score descending, then tie-break stably by id
  const sorted = [...scored].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.hairstyle.id.localeCompare(b.hairstyle.id);
  });

  return sorted.slice(0, Math.max(1, limit));
}

function evaluateStyle(
  hairstyle: HairstyleSpec,
  constraints: HairConstraints,
): Recommendation {
  let score = 50;
  const reasons: LocalizedText[] = [];
  const warnings: LocalizedText[] = [];

  if (hairstyle.bestFaceShapes.includes(constraints.faceShape)) {
    score += 22;
    reasons.push({
      en: `Balances ${constraints.faceShape} face proportions naturally.`,
      'zh-TW': `能自然修飾${faceShapeZh(constraints.faceShape)}臉型比例。`,
    });
  } else if (hairstyle.avoidFaceShapes.includes(constraints.faceShape)) {
    score -= 20;
    warnings.push({
      en: `May emphasize ${constraints.faceShape} face geometry — check the preview carefully.`,
      'zh-TW': `可能會放大${faceShapeZh(constraints.faceShape)}臉型特徵，建議仔細比對預覽。`,
    });
  }

  if (hairstyle.bestTextures.includes(constraints.texture)) {
    score += 12;
    reasons.push({
      en: `Works reliably with ${constraints.texture} hair texture.`,
      'zh-TW': `適合${textureZh(constraints.texture)}髮質，不容易剪完就走鐘。`,
    });
  } else {
    score -= 10;
    warnings.push({
      en: `Less forgiving on ${constraints.texture} hair without salon adjustment.`,
      'zh-TW': `${textureZh(constraints.texture)}髮質剪這款較考驗設計師打薄與燙整調整。`,
    });
  }

  if (hairstyle.bestDensities.includes(constraints.density)) {
    score += 10;
  } else {
    score -= 10;
    warnings.push({
      en: `Density mismatch: ${constraints.density} hair may need extra layering or volume support.`,
      'zh-TW': `髮量匹配提醒：${densityZh(constraints.density)}髮量建議搭配層次或燙澎調整。`,
    });
  }

  if (hairstyle.bestCurls.includes(constraints.curl)) {
    score += 8;
  } else {
    score -= 8;
    warnings.push({
      en: `With ${constraints.curl} hair, ask your stylist how it behaves when air-dried.`,
      'zh-TW': `${curlZh(constraints.curl)}建議先問設計師自然吹乾後的實際捲度落差。`,
    });
  }

  // Respect user's daily styling patience as a strong constraint
  if (constraints.dailyMinutes >= hairstyle.minDailyMinutes) {
    score += 12;
    reasons.push(
      hairstyle.minDailyMinutes === 0
        ? {
            en: 'Zero-minute morning upkeep matches your routine.',
            'zh-TW': '幾乎不用抓頭髮，吹乾就能出門。',
          }
        : {
            en: `Fits within your ${constraints.dailyMinutes}-minute daily styling budget.`,
            'zh-TW': `符合你每天願意花 ${constraints.dailyMinutes} 分鐘整理的習慣。`,
          },
    );
  } else {
    score -= 22;
    warnings.push({
      en: `Usually needs ~${hairstyle.minDailyMinutes} min/day to look like the preview.`,
      'zh-TW': `通常需要約 ${hairstyle.minDailyMinutes} 分鐘整理才會像預覽照，超出你的偏好。`,
    });
  }

  // Boost tier that aligns with the user's comfort level
  if (
    (constraints.goal === 'safe' && hairstyle.tier === 'safe') ||
    (constraints.goal === 'refresh' && hairstyle.tier === 'balanced') ||
    (constraints.goal === 'bold' && hairstyle.tier === 'bold')
  ) {
    score += 14;
  }

  if (hairstyle.sideVolumeWarning && constraints.texture === 'coarse') {
    warnings.push(hairstyle.sideVolumeWarning);
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  return {
    hairstyle,
    score: clamped,
    reasons,
    warnings,
  };
}

function faceShapeZh(shape: HairConstraints['faceShape']): string {
  switch (shape) {
    case 'oval':
      return '鵝蛋臉';
    case 'round':
      return '圓';
    case 'square':
      return '方';
    case 'heart':
      return '心型/倒三角';
    case 'diamond':
      return '菱型';
    case 'oblong':
      return '長';
  }
}

function textureZh(texture: HairConstraints['texture']): string {
  switch (texture) {
    case 'fine':
      return '細軟';
    case 'medium':
      return '一般';
    case 'coarse':
      return '粗硬';
  }
}

function densityZh(density: HairConstraints['density']): string {
  switch (density) {
    case 'thin':
      return '偏少';
    case 'medium':
      return '適中';
    case 'thick':
      return '偏多';
  }
}

function curlZh(curl: HairConstraints['curl']): string {
  switch (curl) {
    case 'straight':
      return '直髮';
    case 'wavy':
      return '微自然捲';
    case 'curly':
      return '明顯自然捲';
  }
}
