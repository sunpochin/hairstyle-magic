import type { LocalizedText } from './types';

export const REPO_URL = 'https://github.com/sunpochin/hairstyle-magic';
export const CONTRIBUTING_URL = `${REPO_URL}/blob/main/CONTRIBUTING.md`;
export const GOOD_FIRST_ISSUES_URL = `${REPO_URL}/issues?q=is%3Aopen+label%3A%22good+first+issue%22`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;

export interface LiveCapability {
  readonly id: string;
  readonly label: LocalizedText;
}

export interface ContributeTrack {
  readonly id: string;
  readonly badge: LocalizedText;
  readonly area: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly ctaLabel: LocalizedText;
  readonly url: string;
  readonly highlight: 'good-first-issue' | 'help-wanted' | 'no-code';
}

// 讓首次連上展示站的人一眼看懂哪些功能已上線可玩、哪些模組正開放社群 PR
export const LIVE_CAPABILITIES: readonly LiveCapability[] = [
  {
    id: 'local-mediapipe',
    label: {
      en: 'Browser MediaPipe FaceLandmarker & Hair Tint ($0)',
      'zh-TW': '瀏覽器 MediaPipe 臉型偵測與即時染髮試色（$0）',
    },
  },
  {
    id: 'constraint-recommender',
    label: {
      en: 'Constraint-first Top 3 matching (8 men’s cuts)',
      'zh-TW': '條件優先前 3 名誠實推薦（8 款男生實戰髮型）',
    },
  },
  {
    id: 'comparison-and-card',
    label: {
      en: 'Before/After slider + copyable Barber Handoff Card',
      'zh-TW': '前後拖曳對比＋一鍵複製設計師施工卡',
    },
  },
  {
    id: 'edge-api',
    label: {
      en: 'Cloudflare Worker API + D1/R2 24h cache + anti-cheat drift check',
      'zh-TW': 'Cloudflare Worker API＋D1/R2 24h 快取＋五官防漂移檢查',
    },
  },
];

export const CONTRIBUTE_TRACKS: readonly ContributeTrack[] = [
  {
    id: 'issue-14-catalog',
    badge: {
      en: 'good first issue · #14',
      'zh-TW': '新手友善 · #14',
    },
    area: 'shared/hairstyles.ts',
    title: {
      en: 'Add women’s & curly/coily presets',
      'zh-TW': '新增女生、捲髮與多元髮型庫',
    },
    description: {
      en: 'Add 4–6 East Asian women’s or curly/coily presets plus category filters — zero GPU or API key needed.',
      'zh-TW': '在資料檔補上 4–6 款女生／自然捲髮型與分類篩選，不需 GPU 或任何付費金鑰即可驗證。',
    },
    ctaLabel: {
      en: 'View Issue #14: women’s & curly presets',
      'zh-TW': '前往 Issue #14：新增女生與捲髮型錄',
    },
    url: `${REPO_URL}/issues/14`,
    highlight: 'good-first-issue',
  },
  {
    id: 'issue-5-providers',
    badge: {
      en: 'help wanted · #5',
      'zh-TW': '徵求協助 · #5',
    },
    area: 'worker/providers/',
    title: {
      en: 'Plug in open-source or alternative AI models',
      'zh-TW': '串接更多 AI 換髮模型（Provider）',
    },
    description: {
      en: 'Implement the minimal HairProvider interface using Web fetch for HairFastGAN, Stable-Hair, FLUX Kontext, or ComfyUI.',
      'zh-TW': '實作精簡的 HairProvider 介面，把 HairFastGAN、Stable-Hair、FLUX Kontext 或 ComfyUI 接進來。',
    },
    ctaLabel: {
      en: 'View Issue #5: community HairProvider',
      'zh-TW': '前往 Issue #5：新增社群 AI Provider',
    },
    url: `${REPO_URL}/issues/5`,
    highlight: 'help-wanted',
  },
  {
    id: 'issue-3-barber-review',
    badge: {
      en: 'barber review · #3',
      'zh-TW': '設計師校準 · #3',
    },
    area: 'shared/hairstyles.ts',
    title: {
      en: 'Calibrate mm guides & salon notes',
      'zh-TW': '校準理髮施工卡的 mm 數與踩雷提醒',
    },
    description: {
      en: 'Barbers, stylists, or regulars: audit our millimeter tapers, side down-perm advice, and trim cadence.',
      'zh-TW': '歡迎美髮設計師或常剪男生頭的朋友檢視兩側推高 mm 數、壓貼燙與造型品建議是否夠貼近現場。',
    },
    ctaLabel: {
      en: 'View Issue #3: barber spec review',
      'zh-TW': '前往 Issue #3：校準施工卡規格',
    },
    url: `${REPO_URL}/issues/3`,
    highlight: 'good-first-issue',
  },
  {
    id: 'issue-15-png-card',
    badge: {
      en: 'good first issue · #15',
      'zh-TW': '新手友善 · #15',
    },
    area: 'src/components/SalonCardModal.tsx',
    title: {
      en: 'Exportable PNG & printable QR salon card',
      'zh-TW': '可下載 PNG 圖片與 QR Code 施工卡',
    },
    description: {
      en: 'Turn the Barber Handoff Card into a one-click PNG image or print-ready sheet to show directly in the chair.',
      'zh-TW': '讓使用者一鍵匯出圖片版施工卡或列印 QR 卡片，坐上理髮椅直接秀給設計師看。',
    },
    ctaLabel: {
      en: 'View Issue #15: PNG & QR salon card',
      'zh-TW': '前往 Issue #15：匯出圖片與 QR 施工卡',
    },
    url: `${REPO_URL}/issues/15`,
    highlight: 'good-first-issue',
  },
  {
    id: 'issue-6-i18n',
    badge: {
      en: 'i18n · #6',
      'zh-TW': '多語系 · #6',
    },
    area: 'shared/i18n.ts',
    title: {
      en: 'Add Japanese, Korean & more locales',
      'zh-TW': '擴充日文、韓文等更多語系',
    },
    description: {
      en: 'Extend Locale with ja, ko, or es — TypeScript strict mode flags every missing translation key automatically.',
      'zh-TW': '在型別與字典補上 ja、ko 等翻譯，TypeScript 嚴格檢查會自動列出所有缺漏欄位。',
    },
    ctaLabel: {
      en: 'View Issue #6: localization pack',
      'zh-TW': '前往 Issue #6：新增日文／韓文語系',
    },
    url: `${REPO_URL}/issues/6`,
    highlight: 'good-first-issue',
  },
  {
    id: 'new-hairstyle-form',
    badge: {
      en: 'no code · issue form',
      'zh-TW': '免寫程式 · 表單提案',
    },
    area: '.github/ISSUE_TEMPLATE/',
    title: {
      en: 'Propose a haircut without writing code',
      'zh-TW': '不會寫程式也能直接提案新髮型',
    },
    description: {
      en: 'Submit a cut’s face-shape fit, styling time, and salon terms via our structured GitHub Issue form.',
      'zh-TW': '透過結構化 GitHub 表單填寫適合臉型、整理時間與設計師術語，就能幫大家補充髮型庫。',
    },
    ctaLabel: {
      en: 'Open New Hairstyle issue form',
      'zh-TW': '填寫新增髮型提案表單',
    },
    url: `${REPO_URL}/issues/new?template=new_hairstyle.yml`,
    highlight: 'no-code',
  },
];
