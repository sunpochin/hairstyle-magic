import type { HairConstraints, HairstyleSpec } from './types';
import { REFERENCE_HAIRSTYLE_ID } from './types';

/**
 * Starter catalog of hairstyles with bilingual copy, constraint metadata,
 * identity-preserving prompt templates, and salon handoff instructions.
 *
 * Contributors can add new entries here (or propose them via the New Hairstyle
 * GitHub Issue template) without touching UI or Worker logic.
 */
export const HAIRSTYLES: readonly HairstyleSpec[] = [
  {
    id: 'korean-textured-crop',
    category: 'mens',
    tier: 'safe',
    name: {
      en: 'Korean Textured Crop',
      'zh-TW': '韓系微分碎蓋',
    },
    tagline: {
      en: 'Soft layered fringe that hides a high forehead and frames the face naturally.',
      'zh-TW': '自然層次碎劉海，修飾額頭與臉側，幾乎人人都能駕馭。',
    },
    bestFaceShapes: ['oval', 'oblong', 'heart', 'diamond'],
    avoidFaceShapes: [],
    bestTextures: ['fine', 'medium', 'coarse'],
    bestDensities: ['thin', 'medium', 'thick'],
    bestCurls: ['straight', 'wavy'],
    minDailyMinutes: 0,
    sideVolumeWarning: {
      en: 'If your sides stick out straight, ask about a side down-perm instead of clipping them too tight.',
      'zh-TW': '若兩側粗硬容易炸毛，建議搭配壓貼燙，不要只單純推太高太短。',
    },
    promptTemplate:
      'Give the subject a natural Korean textured crop (light wispy layered fringe sitting just above the eyebrows, soft tapered sides, subtle crown volume).',
    salon: {
      sidesSpec: {
        en: 'Low-to-mid natural taper (6–9 mm near ears, soft blend into temple).',
        'zh-TW': '兩側自然低漸層（耳周 6–9 mm，往上柔和銜接太陽穴）。',
      },
      topLength: {
        en: '7–9 cm on top with point-cut texture for movement.',
        'zh-TW': '頂部留 7–9 cm，打點剪出空氣層次感。',
      },
      fringeStyle: {
        en: 'Light see-through fringe parted subtly at eyebrows.',
        'zh-TW': '眉毛上方的輕盈碎劉海，保留些許額頭空隙避免厚重。',
      },
      permAdvice: {
        en: 'Optional light root lift or side down-perm for stubborn straight sides.',
        'zh-TW': '可選配輕度摩根燙（增加澎度）或兩側壓貼燙（服貼不炸）。',
      },
      products: {
        en: 'Light matte cream or minimal sea-salt spray.',
        'zh-TW': '少許霧面髮乳或海鹽噴霧抓出線條即可。',
      },
      maintenanceNote: {
        en: 'Trim every 4–5 weeks to keep the fringe and nape clean.',
        'zh-TW': '每 4–5 週修剪一次劉海與後頸線條。',
      },
    },
  },
  {
    id: 'two-block-comma',
    category: 'mens',
    tier: 'balanced',
    name: {
      en: 'Comma Two-Block',
      'zh-TW': '兩側微推逗號劉海',
    },
    tagline: {
      en: 'Clean silhouette with curved split fringe that opens up the forehead gracefully.',
      'zh-TW': '清爽俐落的側邊輪廓，搭配微彎中分/六四分劉海，修飾圓臉與方臉。',
    },
    bestFaceShapes: ['oval', 'round', 'square', 'heart'],
    avoidFaceShapes: ['oblong'],
    bestTextures: ['medium', 'coarse'],
    bestDensities: ['medium', 'thick'],
    bestCurls: ['straight', 'wavy'],
    minDailyMinutes: 3,
    sideVolumeWarning: {
      en: 'Fine hair may fall flat without light blow-drying or root perm.',
      'zh-TW': '細軟髮若不吹整或微燙，劉海容易塌成貼頭皮中分。',
    },
    promptTemplate:
      'Give the subject a clean East Asian two-block haircut with a softly curved comma fringe parted 6:4, exposing part of the forehead while keeping the sides tidy.',
    salon: {
      sidesSpec: {
        en: 'Two-block undercut at 6 mm on the sides with clean natural nape.',
        'zh-TW': '兩側內層推 6 mm（Two-block），後頸收乾淨自然衔接。',
      },
      topLength: {
        en: '9–12 cm in front tapering back to 8 cm at crown.',
        'zh-TW': '前區留 9–12 cm，後頂區約 8 cm。',
      },
      fringeStyle: {
        en: '6:4 side-parted fringe curved gently inward like a comma.',
        'zh-TW': '六四分劉海，髮尾自然向內微彎成逗號弧度。',
      },
      permAdvice: {
        en: 'Light C-curl perm makes the 3-minute morning style effortless.',
        'zh-TW': '建議搭配輕度 C 字捲燙，早上吹乾就能維持弧度。',
      },
      products: {
        en: 'Blow-dry root volume plus light holding spray.',
        'zh-TW': '圓梳或手吹出髮根澎度後，噴少許輕定型噴霧。',
      },
      maintenanceNote: {
        en: 'Sides grow out fast; tidy ears/nape every 3–4 weeks.',
        'zh-TW': '兩側長很快，建議 3–4 週局部修整一次。',
      },
    },
  },
  {
    id: 'ivy-league-short',
    category: 'mens',
    tier: 'safe',
    name: {
      en: 'Short Ivy League',
      'zh-TW': '俐落短常春藤頭',
    },
    tagline: {
      en: 'Sharp, low-sweat classic that instantly boosts jawline clarity and neatness.',
      'zh-TW': '清爽有精神的短髮造型，夏天不怕塌，大幅強化輪廓與俐落感。',
    },
    bestFaceShapes: ['oval', 'round', 'square', 'diamond'],
    avoidFaceShapes: [],
    bestTextures: ['fine', 'medium', 'coarse'],
    bestDensities: ['thin', 'medium', 'thick'],
    bestCurls: ['straight', 'wavy'],
    minDailyMinutes: 3,
    promptTemplate:
      'Give the subject a sharp short Ivy League haircut with neatly tapered sides, a short textured top swept slightly up and to the side, exposing the forehead cleanly.',
    salon: {
      sidesSpec: {
        en: 'Clean mid-taper (3–6 mm at ear edge, blended smoothly into weight line).',
        'zh-TW': '中漸層修剪（耳緣 3–6 mm，滑順往上銜接不留明顯斷層）。',
      },
      topLength: {
        en: '4–5 cm front tapering to 3 cm at the crown.',
        'zh-TW': '前額 4–5 cm 往後收短至 3 cm。',
      },
      fringeStyle: {
        en: 'Short front lifted slightly upward or brushed softly to one side.',
        'zh-TW': '前額短劉海微微上撥或斜側分。',
      },
      permAdvice: {
        en: 'No perm needed; optional side down-perm if sides puff outward.',
        'zh-TW': '通常不需燙髮；兩側特別炸者可局部壓貼燙。',
      },
      products: {
        en: 'Pea-sized matte clay worked through dry hair.',
        'zh-TW': '豆粒大小霧面髮泥，乾髮抓出自然方向即可。',
      },
      maintenanceNote: {
        en: 'Best kept sharp every 3–4 weeks.',
        'zh-TW': '每 3–4 週修剪一次可維持最佳俐落感。',
      },
    },
  },
  {
    id: 'wavy-center-part',
    category: 'mens',
    tier: 'balanced',
    name: {
      en: 'Soft Wavy Center Part',
      'zh-TW': '自然微捲中分',
    },
    tagline: {
      en: 'Relaxed editorial texture that softens strong jawlines and adds effortless charm.',
      'zh-TW': '帶空氣感的微捲中分，能柔化較剛硬的下顎線條，氛圍感拉滿。',
    },
    bestFaceShapes: ['oval', 'square', 'diamond', 'heart'],
    avoidFaceShapes: ['round', 'oblong'],
    bestTextures: ['fine', 'medium'],
    bestDensities: ['medium', 'thick'],
    bestCurls: ['straight', 'wavy', 'curly'],
    minDailyMinutes: 3,
    sideVolumeWarning: {
      en: 'Works poorly with very flat roots unless paired with a subtle wave perm.',
      'zh-TW': '原生極直且易扁塌的頭髮，建議搭配輕度紋理燙。',
    },
    promptTemplate:
      'Give the subject a soft wavy center-parted medium-short hairstyle, natural airy S-waves grazing the temples and cheekbones, relaxed modern styling.',
    salon: {
      sidesSpec: {
        en: 'Scissor-cut sides tucked behind or lightly touching the top of the ear.',
        'zh-TW': '兩側以剪刀保留長度，可微蓋耳上或自然塞耳後。',
      },
      topLength: {
        en: '11–14 cm with graduated soft layers.',
        'zh-TW': '頂部留 11–14 cm，保留柔和低層次。',
      },
      fringeStyle: {
        en: 'Center or 5.5:4.5 part falling gently toward cheekbones.',
        'zh-TW': '中分或五五偏分，弧度順著顴骨自然滑落。',
      },
      permAdvice: {
        en: 'Loose cold perm / shadow perm strongly recommended for straight hair.',
        'zh-TW': '直髮強烈建議搭配鬆感冷燙或萊斯利/紋理燙。',
      },
      products: {
        en: 'Leave-in curl cream or light mousse diffused while drying.',
        'zh-TW': '免沖洗捲度乳或輕質慕斯，烘乾/撥乾維持線條。',
      },
      maintenanceNote: {
        en: 'Trim weight every 6–8 weeks while preserving length.',
        'zh-TW': '每 6–8 週修剪厚重處即可，不需頻繁推剪。',
      },
    },
  },
  {
    id: 'textured-buzz-fade',
    category: 'mens',
    tier: 'bold',
    name: {
      en: 'Textured Buzz Fade',
      'zh-TW': '漸層質感寸頭',
    },
    tagline: {
      en: 'Zero-minute morning routine with confident, sculpted head proportions.',
      'zh-TW': '早上 0 分鐘整理，極致清爽且凸顯眉眼與五官立體度。',
    },
    bestFaceShapes: ['oval', 'square', 'diamond'],
    avoidFaceShapes: ['round', 'oblong'],
    bestTextures: ['medium', 'coarse'],
    bestDensities: ['medium', 'thick'],
    bestCurls: ['straight', 'wavy', 'curly'],
    minDailyMinutes: 0,
    sideVolumeWarning: {
      en: 'Exposes skull shape and hairline fully; best when forehead and head contour feel balanced.',
      'zh-TW': '會完整呈現頭型與髮際線，若特別在意額角或扁頭可先與設計師評估長度。',
    },
    promptTemplate:
      'Give the subject a crisp textured buzz cut with a clean low-to-mid skin taper fade around the ears and neck, retaining a uniform neat short length on top.',
    salon: {
      sidesSpec: {
        en: 'Low or mid fade tapering from 1.5 mm cleanly up to top guard.',
        'zh-TW': '低到中漸層，耳周從 1.5 mm 順暢銜接至頂部長度。',
      },
      topLength: {
        en: '9–15 mm uniform guard or scissor-over-comb textured buzz.',
        'zh-TW': '頂部統一推 9–15 mm，或剪刀修出自然圓弧頭型。',
      },
      fringeStyle: {
        en: 'Natural hairline left soft (avoid overly harsh razor lineups).',
        'zh-TW': '保留自然柔和髮際線，避免刻意剃成過硬的直角框。',
      },
      permAdvice: {
        en: 'No perm required.',
        'zh-TW': '完全不需要燙髮。',
      },
      products: {
        en: 'None required — scalp moisturizer or SPF outdoors.',
        'zh-TW': '不需任何髮品（戶外記得留意頭皮防曬）。',
      },
      maintenanceNote: {
        en: 'Maintain fade every 2–3 weeks to stay crisp.',
        'zh-TW': '每 2–3 週修整一次漸層輪廓。',
      },
    },
  },
  {
    id: 'modern-wolf-mullet',
    category: 'mens',
    tier: 'bold',
    name: {
      en: 'Modern Soft Wolf Cut',
      'zh-TW': '現代輕盈狼尾剪',
    },
    tagline: {
      en: 'Layered crown volume with subtle tapered nape for expressive, effortless edge.',
      'zh-TW': '頂部澎鬆有層次、後頸保留柔和微長線條，辨識度高且修飾頸部比例。',
    },
    bestFaceShapes: ['oval', 'round', 'heart', 'diamond'],
    avoidFaceShapes: [],
    bestTextures: ['fine', 'medium', 'coarse'],
    bestDensities: ['medium', 'thick'],
    bestCurls: ['straight', 'wavy', 'curly'],
    minDailyMinutes: 10,
    sideVolumeWarning: {
      en: 'Requires deliberate blow-drying and light texture cream so the nape does not look overgrown.',
      'zh-TW': '需要簡單吹整與抓出層次，否則容易看起來像「單純沒去剪頭髮」。',
    },
    promptTemplate:
      'Give the subject a modern soft wolf cut (subtle Korean mullet-lite) with airy layered crown volume, face-framing side layers, and a neat wispy tapered nape just past the neckline.',
    salon: {
      sidesSpec: {
        en: 'Layered and lightly thinned around ears (no harsh shaved undercut).',
        'zh-TW': '耳側保留柔和層次並打薄，不推硬邊斷層。',
      },
      topLength: {
        en: '10–13 cm layered top with crown texture.',
        'zh-TW': '頂部 10–13 cm，剪出明顯空氣層次。',
      },
      fringeStyle: {
        en: 'Wispy layered fringe blending into cheekbone framing strands.',
        'zh-TW': '碎層次劉海順接到臉側修飾髮束。',
      },
      permAdvice: {
        en: 'Soft directional wave perm adds effortless flow.',
        'zh-TW': '微彎紋理燙能大幅降低早上吹整難度。',
      },
      products: {
        en: 'Light fiber cream or texture spray focused on crown and nape flick.',
        'zh-TW': '輕感線條乳或蓬鬆噴霧，加強頂部與髮尾微翹感。',
      },
      maintenanceNote: {
        en: 'Shape layers every 5–6 weeks.',
        'zh-TW': '每 5–6 週修整層次與後頸長度。',
      },
    },
  },
  {
    id: 'textured-french-crop',
    category: 'mens',
    tier: 'safe',
    name: {
      en: 'Textured French Crop',
      'zh-TW': '法式層次短碎剪',
    },
    tagline: {
      en: 'Choppy forward top with clean faded sides that hides corners and stays sharp in humidity.',
      'zh-TW': '清爽俐落的短前額碎剪配乾淨漸層，超抗濕氣又能修飾M型額角。',
    },
    bestFaceShapes: ['oval', 'square', 'diamond', 'oblong'],
    avoidFaceShapes: [],
    bestTextures: ['fine', 'medium', 'coarse'],
    bestDensities: ['thin', 'medium', 'thick'],
    bestCurls: ['straight', 'wavy'],
    minDailyMinutes: 0,
    sideVolumeWarning: {
      en: 'Strong cowlicks at the hairline can make a blunt fringe split — ask for choppy texturizing instead.',
      'zh-TW': '前額若有明顯髮旋分線，建議打碎層次避免齊劉海分岔。',
    },
    promptTemplate:
      'Give the subject a clean textured French crop with choppy forward-brushed top layers, a short textured fringe sitting high across the forehead, and a crisp low-to-mid taper fade on the sides.',
    salon: {
      sidesSpec: {
        en: 'Low or mid skin-taper fade (1.5–4.5 mm around ears blending smoothly).',
        'zh-TW': '低到中漸層（耳周 1.5–4.5 mm，順暢銜接頂部重量線）。',
      },
      topLength: {
        en: '4–6 cm pushed forward with heavy point-cut texture.',
        'zh-TW': '頂部留 4–6 cm 往前順梳，深度打碎出顆粒層次。',
      },
      fringeStyle: {
        en: 'Short choppy fringe resting one-third down the forehead.',
        'zh-TW': '高於眉毛的短碎劉海（不刻意齊平）。',
      },
      permAdvice: {
        en: 'Optional side down-perm for stubbornly projecting Asian sides.',
        'zh-TW': '兩側極易炸毛者可選配局部壓貼燙。',
      },
      products: {
        en: 'Optional dusting of texture powder or minimal matte paste.',
        'zh-TW': '免抓也可出門；想更立體可拍一點蓬鬆粉或霧面髮泥。',
      },
      maintenanceNote: {
        en: 'Refresh fade every 3–4 weeks.',
        'zh-TW': '每 3–4 週修整一次兩側漸層與前額碎感。',
      },
    },
  },
  {
    id: 'executive-side-part',
    category: 'mens',
    tier: 'balanced',
    name: {
      en: 'Modern Side Part',
      'zh-TW': '現代俐落側分',
    },
    tagline: {
      en: 'Timeless scissor-tapered silhouette that works from daily office meetings to weddings.',
      'zh-TW': '經典剪刀修飾側分造型，從上班簡報到正式場合都穩重加分。',
    },
    bestFaceShapes: ['oval', 'round', 'square', 'heart'],
    avoidFaceShapes: [],
    bestTextures: ['fine', 'medium', 'coarse'],
    bestDensities: ['thin', 'medium', 'thick'],
    bestCurls: ['straight', 'wavy'],
    minDailyMinutes: 3,
    sideVolumeWarning: {
      en: 'Avoid a razor-hard shaved part line unless you want constant weekly upkeep.',
      'zh-TW': '不建議刻意剃出極深的刻線分邊，長出來過渡期會很明顯。',
    },
    promptTemplate:
      'Give the subject a modern classic men’s side part haircut with soft scissor-tapered sides, natural lift at the front hairline swept diagonally across, and a clean matte-to-satin finish.',
    salon: {
      sidesSpec: {
        en: 'Natural scissor taper (6–12 mm near ears, fuller weight line than an undercut).',
        'zh-TW': '剪刀自然漸層（耳周 6–12 mm，保留比 Undercut 更柔和的厚度）。',
      },
      topLength: {
        en: '7–10 cm front tapering smoothly to 5–6 cm at the crown.',
        'zh-TW': '前額 7–10 cm 往後漸短至頂部 5–6 cm。',
      },
      fringeStyle: {
        en: 'Natural 7:3 or 8:2 diagonal sweep leaving the forehead open.',
        'zh-TW': '自然七三或八二分線，斜向撥起露出額頭。',
      },
      permAdvice: {
        en: 'Optional root lift perm if hair collapses straight forward.',
        'zh-TW': '若前額習慣死直往前塌，可考慮輕微向後流向燙。',
      },
      products: {
        en: 'Low-shine cream or water-based matte pomade.',
        'zh-TW': '低光澤髮乳或水性霧面髮油（不黏不油膩）。',
      },
      maintenanceNote: {
        en: 'Trim every 4–5 weeks to preserve clean side proportions.',
        'zh-TW': '每 4–5 週修剪一次維持乾淨側邊線條。',
      },
    },
  },
];

export function getHairstyleById(id: string): HairstyleSpec | undefined {
  return HAIRSTYLES.find((style) => style.id === id);
}

/**
 * Builds a synthetic HairstyleSpec when the user uploads a custom reference
 * hairstyle photo ("Try this haircut on me") instead of picking a catalog preset.
 */
export function buildReferenceHairstyleSpec(constraints: HairConstraints): HairstyleSpec {
  return {
    id: REFERENCE_HAIRSTYLE_ID,
    category: 'unisex',
    tier: 'balanced',
    name: {
      en: 'Custom Reference Cut',
      'zh-TW': '自訂參考圖髮型',
    },
    tagline: {
      en: 'Transferred from your uploaded reference haircut photo.',
      'zh-TW': '依據你上傳的參考髮型照片模擬轉換。',
    },
    bestFaceShapes: [constraints.faceShape],
    avoidFaceShapes: [],
    bestTextures: [constraints.texture],
    bestDensities: [constraints.density],
    bestCurls: [constraints.curl],
    minDailyMinutes: constraints.dailyMinutes,
    sideVolumeWarning: {
      en: 'Your natural hair texture and density determine how closely this reference silhouette holds without daily styling.',
      'zh-TW': '最終輪廓仍會受你本身的髮質粗細與髮量影響，建議一併拿原圖與側面給設計師確認可行性。',
    },
    promptTemplate:
      'Transfer ONLY the haircut silhouette, length, bangs, layering, and volume from the reference haircut photo onto the subject.',
    salon: {
      sidesSpec: {
        en: 'Show the uploaded reference photo to confirm ear-area taper and sideburn length.',
        'zh-TW': '請直接出示參考照片給設計師，確認耳周推高幅度與鬢角長度。',
      },
      topLength: {
        en: 'Match the reference photo crown-to-front ratio adapted to your natural density.',
        'zh-TW': '依參考圖的頭頂與前額比例修剪，並配合你本身的髮量調整層次。',
      },
      fringeStyle: {
        en: 'Check whether your natural hairline and cowlick support the reference fringe.',
        'zh-TW': '剪之前請先與設計師確認髮際線與髮流旋渦是否適合該瀏海方向。',
      },
      permAdvice: {
        en: 'Ask whether a light down perm or root perm is needed to replicate the reference shape.',
        'zh-TW': '詢問設計師是否需搭配局部壓貼燙或微捲燙，才能還原參考圖弧度。',
      },
      products: {
        en: 'Ask your barber which matte clay or light cream fits your hair texture.',
        'zh-TW': '請設計師依你的髮質推薦合適的霧面髮泥或低光澤髮乳。',
      },
      maintenanceNote: {
        en: 'Schedule a follow-up trim in 3–5 weeks to maintain the silhouette.',
        'zh-TW': '建議 3–5 週回店微調一次，維持整體輪廓線條。',
      },
    },
  };
}
