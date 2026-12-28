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
    en: 'Interactive Edge Demo (Mock Mode): Local MediaPipe face-shape detection, hair color tint, honest matching, and barber cards run live at $0. Haircut synthesis uses a placeholder SVG until a community HairProvider or GEMINI_API_KEY is connected.',
    'zh-TW': '互動展示模式（Mock Mode）：瀏覽器端 MediaPipe 臉型偵測、即時染髮試色、誠實髮型推薦與設計師施工卡皆已可免費體驗；生圖預覽目前顯示模擬示意圖，歡迎社群 PR 串接開源模型或設定 GEMINI_API_KEY。',
  },
  mockNoticeAction: {
    en: 'See what to contribute',
    'zh-TW': '看看可以貢獻什麼',
  },
  navContribute: {
    en: 'What to contribute',
    'zh-TW': '參與貢獻',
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
  tintPanelTitle: {
    en: 'Live hair color tint ($0, local)',
    'zh-TW': '即時染髮色預覽（0 元・本地運算）',
  },
  tintPanelHint: {
    en: 'Uses MediaPipe hair segmentation in your browser to test natural shades without any API call.',
    'zh-TW': '使用瀏覽器內建 MediaPipe 髮絲遮罩即時試色，完全不花費任何 API 額度。',
  },
  tintReset: {
    en: 'Reset color',
    'zh-TW': '還原原髮色',
  },
  tintSampleHint: {
    en: 'Upload a real photo above to test live local hair color tinting.',
    'zh-TW': '請先在上方上傳真人照片，即可免費試染髮色。',
  },
  tintSegmenting: {
    en: 'Segmenting hair mask locally…',
    'zh-TW': '正在本地偵測髮絲區域…',
  },
  tintNoHair: {
    en: 'Could not isolate a clear hair region in this photo.',
    'zh-TW': '此照片無法清楚辨識髮絲區域，請換一張光線均勻的正面照。',
  },
  tintUnavailable: {
    en: 'Browser hair segmentation is unavailable offline or without WebGL/WASM.',
    'zh-TW': '目前瀏覽器無法載入視覺分割模型（離線或不支援 WebGL/WASM）。',
  },
  tintPreviewAlt: {
    en: 'Local hair color tint preview',
    'zh-TW': '本地染髮試色預覽',
  },
  tintIntensityLabel: {
    en: 'Tint intensity',
    'zh-TW': '染色顯色度',
  },
  tintLocalBadge: {
    en: 'Rendered 100% on your device Canvas · $0 API cost',
    'zh-TW': '100% 裝置端 Canvas 合成 · API 成本 0 元',
  },
  identityChecking: {
    en: 'Verifying facial identity locally…',
    'zh-TW': '正在本地比對五官一致性…',
  },
  identitySkippedMock: {
    en: 'Mock preview — anti-cheat face check skipped',
    'zh-TW': '模擬預覽模式 — 略過五官防漂移檢查',
  },
  identityLabel: {
    en: 'Anti-cheat face check',
    'zh-TW': '五官誠實度檢查',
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
    en: '3. Choose a cut or try a reference photo',
    'zh-TW': '3. 挑選推薦髮型或上傳參考圖試剪',
  },
  modePresets: {
    en: 'Top 3 Honest Matches',
    'zh-TW': '條件推薦前 3 名',
  },
  modeReference: {
    en: 'Reference Photo (Try this cut on me)',
    'zh-TW': '參考髮型圖試剪（把這顆頭套到我頭上）',
  },
  referenceTitle: {
    en: 'Upload a haircut reference photo',
    'zh-TW': '上傳你想嘗試的參考髮型照片',
  },
  referenceHint: {
    en: 'Compressed locally in your browser. AI transfers ONLY the hair silhouette onto your photo while keeping your exact face.',
    'zh-TW': '照片會在瀏覽器本地壓縮。AI 只會轉移參考圖的髮型輪廓與層次，完全保留你原本的五官。',
  },
  referenceUploadButton: {
    en: 'Choose reference haircut',
    'zh-TW': '選擇參考髮型圖',
  },
  referenceClearButton: {
    en: 'Remove',
    'zh-TW': '移除圖片',
  },
  referencePreviewCta: {
    en: 'Try this haircut on me',
    'zh-TW': '套用這款參考髮型預覽',
  },
  referenceAlt: {
    en: 'Uploaded reference haircut',
    'zh-TW': '已上傳的參考髮型圖',
  },
  referenceRealisticNote: {
    en: 'Honest reality check: reference models often have studio lighting and blow-dried volume — toggle Air-dried vs. Everyday after previewing.',
    'zh-TW': '誠實提醒：參考圖常有攝影棚打光與造型吹整，生圖後可切換「剛吹乾未抓」對照真實日常狀態。',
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
  contributeEyebrow: {
    en: 'Open Source · MIT',
    'zh-TW': '開源專案 · MIT 授權',
  },
  contributeTitle: {
    en: 'Open Source Roadmap — What can you contribute?',
    'zh-TW': '開源共創路線圖 — 你可以來貢獻什麼？',
  },
  contributeSubtitle: {
    en: 'No GPU, Cloudflare account, or paid API key required. Pick a bite-sized track below and test everything locally with npm run check.',
    'zh-TW': '不需要 GPU、Cloudflare 帳號或付費 API Key。從下方挑選一個具體題目，用 npm run check 即可在本地完整驗證並送出 PR。',
  },
  contributeAllIssuesCta: {
    en: 'Browse good first issues',
    'zh-TW': '瀏覽新手友善 Issue',
  },
  contributeGuideCta: {
    en: 'Read CONTRIBUTING.md',
    'zh-TW': '閱讀貢獻指南',
  },
  contributeLiveTitle: {
    en: 'Already live in this demo',
    'zh-TW': '這個展示網頁目前已可實際體驗的功能',
  },
  contributeTracksTitle: {
    en: 'Open tracks ready for community PRs',
    'zh-TW': '目前開放社群認領的貢獻方向',
  },
  footerContribute: {
    en: 'Open source (MIT) · Built on Cloudflare Workers + MediaPipe',
    'zh-TW': '開源專案（MIT）· 建置於 Cloudflare Workers + MediaPipe',
  },
  footerGoodFirstIssues: {
    en: 'Good first issues',
    'zh-TW': '新手友善議題',
  },
  footerContributing: {
    en: 'Contributing guide',
    'zh-TW': '貢獻指南',
  },
} as const satisfies Record<string, LocalizedText>;
