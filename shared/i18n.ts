import type { Locale, LocalizedText } from './types';

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export const UI_COPY = {
  brandTagline: {
    en: "Honest men's hairstyle preview & barber handoff card — zero face-swapping tricks.",
    'zh-TW': '男生誠實髮型預覽與理髮施工卡（v1 男生版）— 不偷修臉、不開美肌濾鏡。',
  },
  privacyBadge: {
    en: 'Photos processed locally first · Auto-deleted in 24h on edge',
    'zh-TW': '優先本地處理 · 邊緣暫存 24 小時自動刪除',
  },
  mockNotice: {
    en: 'Running in zero-cost Mock Mode — configure GEMINI_API_KEY on the Worker for real AI generation.',
    'zh-TW': '目前為零成本模擬模式（Mock Mode）— 設定 GEMINI_API_KEY 即可啟用真實 AI 生圖。',
  },
  step1Title: {
    en: '1. Upload a clear front photo',
    'zh-TW': '1. 上傳清晰的正面照片',
  },
  step1Hint: {
    en: 'Resized in your browser before leaving your device. No face data is stored permanently.',
    'zh-TW': '上傳前會先在瀏覽器本地壓縮，不會永久留存任何臉部照片。',
  },
  uploadButton: {
    en: 'Choose photo',
    'zh-TW': '選擇照片',
  },
  useSampleButton: {
    en: 'Use sample silhouette',
    'zh-TW': '使用範例頭像體驗',
  },
  detectFaceButton: {
    en: 'Auto-detect face shape ($0, local)',
    'zh-TW': '本地自動偵測臉型（0 元）',
  },
  detectingFace: {
    en: 'Analyzing face shape…',
    'zh-TW': '正在偵測臉型…',
  },
  detectSampleHint: {
    en: 'Upload a real photo first to run local MediaPipe face-shape detection.',
    'zh-TW': '請先上傳真人照片，才能在本地跑 MediaPipe 臉型偵測。',
  },
  detectNoFace: {
    en: 'No clear front face detected — adjust lighting or choose manually below.',
    'zh-TW': '未偵測到清晰正臉，請換一張光線充足的照片或在下方手動選擇。',
  },
  detectUnavailable: {
    en: 'Browser vision model unavailable offline — select face shape manually below.',
    'zh-TW': '瀏覽器視覺模型暫時無法載入，請直接在下方手動選擇臉型。',
  },
  detectedFaceBadge: {
    en: 'Detected face shape',
    'zh-TW': '偵測結果',
  },
  step2Title: {
    en: '2. Tell the honest hair constraints',
    'zh-TW': '2. 誠實勾選你的髮質與整理習慣',
  },
  faceShapeLabel: { en: 'Face shape', 'zh-TW': '臉型' },
  textureLabel: { en: 'Hair texture', 'zh-TW': '髮質粗細' },
  densityLabel: { en: 'Hair density', 'zh-TW': '髮量' },
  curlLabel: { en: 'Natural curl', 'zh-TW': '自然捲程度' },
  minutesLabel: { en: 'Daily styling patience', 'zh-TW': '每天願意整理時間' },
  goalLabel: { en: 'Change comfort level', 'zh-TW': '想改變的幅度' },
  step3Title: {
    en: '3. Top 3 honest matches',
    'zh-TW': '3. 最符合你條件的 3 款推薦',
  },
  previewCta: {
    en: 'Preview this cut',
    'zh-TW': '預覽這款髮型',
  },
  previewing: {
    en: 'Generating preview…',
    'zh-TW': '正在生成預覽…',
  },
  whyFits: {
    en: 'Why this fits',
    'zh-TW': '推薦理由',
  },
  watchOut: {
    en: 'Watch out for',
    'zh-TW': '踩雷提醒',
  },
  step4Title: {
    en: '4. Honest comparison & salon card',
    'zh-TW': '4. 前後對比與設計師施工卡',
  },
  beforeLabel: { en: 'Before', 'zh-TW': '原本' },
  afterLabel: { en: 'After', 'zh-TW': '預覽' },
  sliderLabel: {
    en: 'Compare before and after hairstyle preview',
    'zh-TW': '拖曳比較換髮型前後差異',
  },
  stateNatural: { en: 'Air-dried (0 min)', 'zh-TW': '剛吹乾未抓' },
  stateEveryday: { en: 'Everyday (3 min)', 'zh-TW': '日常 3 分鐘' },
  stateStyled: { en: 'Going out (10 min)', 'zh-TW': '認真出門抓過' },
  openSalonCard: {
    en: 'View barber / salon card',
    'zh-TW': '查看設計師施工卡',
  },
  copySalonCard: {
    en: 'Copy text for LINE / chat',
    'zh-TW': '複製文字傳給設計師',
  },
  copied: {
    en: 'Copied!',
    'zh-TW': '已複製！',
  },
  close: { en: 'Close', 'zh-TW': '關閉' },
  matchScore: { en: 'Fit score', 'zh-TW': '契合度' },
  footerContribute: {
    en: 'Open source (MIT) · Add a hairstyle or AI provider via PR',
    'zh-TW': '開源專案（MIT）· 歡迎提交 PR 新增髮型或 AI 模型',
  },
} as const satisfies Record<string, LocalizedText>;
