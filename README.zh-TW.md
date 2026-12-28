# Hairstyle Magic（髮型魔法：誠實髮型預覽與設計師施工卡）

[![CI](https://github.com/sunpochin/hairstyle-magic/actions/workflows/ci.yml/badge.svg)](https://github.com/sunpochin/hairstyle-magic/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

**誠實、隱私優先的 AI 男生髮型預覽與理髮施工卡（v1 先專注於男生版，內建 8 款實戰髮型與壓貼燙／漸層 mm 數說明）— 不偷修臉、不永久留存人臉照片，直接跑在 Cloudflare 免費邊緣架構上。**

**[Cloudflare 線上展示網頁 →](https://hairstyle-magic.sunpochin.workers.dev)** · [English](./README.md) · [繁體中文](./README.zh-TW.md)

> **原創說明**：本 repo 程式碼與髮型資料皆為 100% 原創 MIT 撰寫，未複製任何外部專案原始碼或圖庫。

---

## 為什麼想做這個專案？

市面上大多數 AI 換髮型 App 在真正坐上理髮椅那刻就破功了：

1. **偷修臉陷阱**：模型順便幫你瘦臉、磨皮、調光線，預覽看起來超帥，剪完卻完全不是自己。
2. **忽略現實條件**：不管髮質細軟／粗硬、髮量、自然捲、兩側會不會炸，也不管你早上到底願不願意花時間整理。
3. **理髮廳溝通斷層**：拿精修圖給設計師看，設計師只會說：「這是電棒夾過＋打光才長這樣，你剪完不會變這樣。」

Hairstyle Magic 的核心設計：

- **鎖臉防作弊（Anti-Cheat）**：Prompt 明確鎖定五官與光線，並預留瀏覽器端關鍵點比例比對掛鉤。
- **條件優先推薦（Listens First）**：在花任何生圖費用前，先用臉型、髮質、髮量、自然捲、每天願意整理幾分鐘（`0／3／10` 分鐘）免費排出最適合的 3 款。
- **三種真實狀態切換**：剛吹乾未抓／日常 3 分鐘／認真出門抓過。
- **一鍵複製設計師施工卡**：直接翻成兩側推高 mm 數、燙髮建議（壓貼燙／摩根燙／冷燙）、髮品與修剪週期，方便傳 LINE 給設計師。
- **可插拔 AI Provider**：預設內建零成本 `MockHairProvider` 與可直接啟用的 `GeminiHairProvider`，歡迎社群接上 `HairFastGAN`、`Stable-Hair`、`FLUX Kontext` 或本地 ComfyUI。

---

## 60 秒本地啟動（完全不需要 API Key）

```bash
git clone https://github.com/sunpochin/hairstyle-magic.git
cd hairstyle-magic
npm install
npm run dev
```

若要同時啟動前端與本地 Cloudflare Worker API：

```bash
cp .dev.vars.example .dev.vars
npm run dev:full
```

提交 PR 前請先跑完整檢查：

```bash
npm run check   # typecheck + eslint + vitest + vite build
```

---

## 啟用真實 AI 生圖（Google AI / Gemini）

1. 前往 [Google AI Studio](https://aistudio.google.com/) 取得 API Key（生圖模型需啟用付費層；付費層下 API 請求不會用於訓練模型）。
2. 將金鑰寫進本地 `.dev.vars`（**絕不要 commit**）：

   ```dotenv
   HAIR_PROVIDER=gemini
   GEMINI_API_KEY=your_key_here
   ```

3. 部署至 Cloudflare Workers：

   ```bash
   npx wrangler secret put GEMINI_API_KEY
   # 將 wrangler.toml 的 HAIR_PROVIDER 改為 "gemini" 後執行：
   npm run deploy
   ```

4. **省錢與安全建議**：務必設定 Google Cloud 預算警示與 Quota 上限、搭配 Cloudflare Turnstile 防機器人，並綁定 D1（`migrations/0001_init.sql`）啟用 `DAILY_FREE_PREVIEWS` 每日限流。

---

## 歡迎一起貢獻！

不需要 API Key 也能參與貢獻，詳見英文版 [CONTRIBUTING.md](./CONTRIBUTING.md) 與 [good first issue 列表](https://github.com/sunpochin/hairstyle-magic/issues?q=is%3Aopen+label%3A%22good+first+issue%22)：

- 新增女生、捲髮或各地區熱門髮型規格到 [`shared/hairstyles.ts`](./shared/hairstyles.ts)（也可直接填 [New Hairstyle 表單](./.github/ISSUE_TEMPLATE/new_hairstyle.yml)）。
- 整合 `@mediapipe/tasks-vision`（自動偵測臉型、姿勢引導、免費即時髮色試染）。
- 新增 AI Provider（`HairFastGAN`、`Stable-Hair`、`FLUX Kontext`）。
- 新增日文、韓文等語系包。

---

## 授權

[MIT](./LICENSE) © 2026 Sun Pochin
