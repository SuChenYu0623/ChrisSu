# TODO

來源：`worklog/2026-12-25-site-evaluation.md` 的全站評估，以及 PR #6 的程式碼審查。
已處理的項目不列在這裡。

## 瘦身與部署（PR #6 之後那一輪沒做完的）

- [ ] 相簿原圖 200–370 KB 直接當縮圖（需要新增圖片處理依賴）。
- [ ] `NotesPage` chunk 332 kB（gzip 105 kB），主要是 react-markdown 與 shiki core；進筆記頁才會載入。
- [ ] shiki 的 11 種語言在第一次顯示 code block 時全部載入，可改成用到才載入。
- [ ] `react-router` 6.x 全系列有 high 等級通報（open redirect、ReDoS、SSR hydration），修正版只在 v7。本站沒有 SSR、沒有由使用者輸入決定的導向，實際風險低；升 v7 是大版本變更，需另外評估。
- [ ] `brace-expansion` 的 high 通報來自開發工具的間接依賴，不進 production bundle；可用 `npm audit fix` 修（會連帶更新 lockfile 內其他套件）。
- [ ] `og:image` 是相對路徑，社群分享預覽抓不到圖。改絕對網址需要決定正式站網址放哪裡。
- [ ] `actions/checkout@v4`、`actions/setup-node@v4` 本身以 Node 20 為目標，GitHub 目前強制它們跑在 Node 24 並在每次 run 顯示棄用警告；需要升到支援 Node 24 的新大版本。`peaceiris/actions-gh-pages@v4` 沒出現在警告裡，升級時一併確認。
- [ ] Actions 用 tag 而非 commit SHA 固定版本。
- [ ] 評估改用 GitHub 官方 Pages 部署（`actions/deploy-pages`），不需要 `gh-pages` 分支與 `contents: write`。
- [ ] `deploy` job 重新 build 一次，沒有沿用 `check` job 的產出。
- [ ] `ci.yml` 沒有 `concurrency`：連續兩次 push master 時，較早的部署可能晚完成而蓋掉較新的內容。
- [ ] chunk 載入失敗時只會自動重新載入一次；持續失敗（離線、檔案真的壞掉）仍是整頁空白，沒有錯誤邊界。
- [ ] react-router 6.30 在開發模式會印兩則 v7 future flag 警告（production 不會）。
- [ ] 沒有自訂網域。
- [ ] `ToolsPage.module.css` 的 `.col2` / `.col6` / `.col4` 是舊命名。
- [ ] `public/home_icon.jpg` 同時當 favicon、apple-touch-icon 與 manifest 圖示，沒有各尺寸的版本。

## 內容

- [ ] 待寫的筆記題目（原本只有「待補」的 31 篇已移除，要寫時照 `docs/content-guide.md` 的格式加回來）：
  - Cheatsheet：Pandas & Numpy、MSSQL 速查、PostgreSQL 速查、Elasticsearch 速查、Docker / docker-compose、gcloud / gsutil、Redis 指令、Git 速查
  - Crawling：爬蟲系統架構：排程 → 抓取 → 資料流、Python 爬蟲工具選擇：requests / httpx / curl-cffi、Scrapy 實戰心得、Playwright 反偵測技巧、JS F12 inline 爬蟲技巧、逆向解密、RabbitMQ 在爬蟲流程的角色
  - Backend & System Design：FastAPI 基礎與心得、RabbitMQ：交換器 / queue / ack 策略、Redis：cache / rate limit / 分散式鎖、Postgres vs Elasticsearch：什麼用什麼、Docker compose 多服務組合
  - Frontend：React HOOK 整理、Next.js App Router 心得、Chrome Extension 開發筆記
  - DevOps & Cloud：Docker / docker-compose 從零到部署、GCP Cloud Run 實戰、GCS 檔案管理模式、Gemini / Vertex AI API 整合
  - Workflow：Spec-driven dev with Claude：完整流程、Code review prompt 模板、跟 AI 協作的反模式、Plan / spec 文件的長期維護
- [ ] Tools 只有 2 個，跟新定位關係不大：決定要不要整頁拿掉。
- [ ] Photos 只有 1 本相簿 6 張。
- [ ] 首頁的「4 年 5 個月」是靜態文字（Hero 說明與 About 卡片各一處），要手動更新。
- [ ] 待寫的專案頁（照 `docs/content-guide.md` 的專案頁樣板，每個大類一批）：
  - AI 應用：Agent 批次查證流程、企業盡調平台：名片辨識與 LLM 報告、自動探索網站並產出爬蟲的 Claude skill、新聞圖片描述模型（個人）
  - 數據工程：企業盡調資料管線、KOL 跨平台帳號關聯與每日指標、收錄監控與資料品質驗測
  - 資料擷取：地圖評論收錄與星等月報、搜尋廣告與 SEO 監測、企業與政府公開資料爬蟲群、議會議事錄與會議音訊收錄、App 商店評論收錄、求職網站收錄、電商數據收錄（前公司）、教師甄選簡章爬蟲（個人）、以 Chrome Extension 當 worker 的新聞爬蟲（個人）
- [ ] 某個大類的專案頁都寫完後，移除該大類的總覽筆記與 `projects.ts` 的 `overviewNotePath`。
- [ ] 專案清單仍要維護 `data/projects.ts` 和 `.md` 兩處（漏掉會被 `projects.test.ts` 擋下）。
- [ ] About 頭像是貓圖，以履歷用途辨識度低。

## SEO 與架構

- [ ] HashRouter 加上全站共用同一個 `<title>`，筆記不會被搜尋引擎個別收錄；也無法用網址直接連到筆記的某個小標。
- [ ] 筆記清單仍要維護 `data/notes.ts` 和 `.md` 兩處（漏掉會被 `notes.test.ts` 擋下，但還是兩處）。
- [ ] 相片寬高要手寫在 `data/photos.ts`。

## 視覺與 UX

- [ ] About / Photos / Notes / Tools 四頁的內容寬度與對齊方式不一致。
- [ ] 筆記 H1 下方有兩條分隔線疊在一起。
- [ ] 筆記側欄搜尋只比對標題。
- [ ] 筆記總覽卡片每類只列 5 篇，沒有「看全部」的提示。
- [ ] Lightbox 用 `replace` 寫網址，按瀏覽器上一頁不會關閉 Lightbox，而是離開相簿。
- [ ] 錯誤訊息用主色橘色，`tokens.css` 沒有 danger 類的顏色。
- [ ] `TextArea` 的 textarea 沒有把全域的 `border-radius` 歸零，上方兩角可能露出外框底色（未實測）。
- [ ] 手機寬度沒有實測過（評估與 PR #6 都只看了桌機）。

## 筆記頁（PR #6 審查的小問題）

- [ ] 最後一個標題在頁尾捲不到頂時，目錄高亮會停在前一項。
- [ ] 標題含行內格式（反引號、粗體）時，目錄顯示原始 markdown 符號；`## Title ##` 顯示成「Title ##」。
- [ ] 標題只有符號時 id 為空字串，點目錄沒反應。
- [ ] 目錄點擊後焦點不會移到標題；捲動動畫沒有尊重 `prefers-reduced-motion`；目前項目沒有 `aria-current`。
- [ ] code block 語言名含符號會被截斷（`c++` → `c`、`shell-session` → `shell`）。
- [ ] HTML 區塊裡的 `## ` 會變成點了沒反應的目錄項。

## 工具頁（PR #6 審查的小問題）

- [ ] cookie：`=abc` 這種沒有 key 的項目會產生一列空 key。
- [ ] cookie：以換行分隔的輸入會被當成一個 key；不支援 `Cookie: ` 標頭前綴或 DevTools 表格格式。
- [ ] 重複元素：物件 key 順序不同不算重複；`NaN`、`Infinity` 會和 `null` 視為相同。
- [ ] 重複元素：不支援巢狀 key（`a.id`）；指定 key 時沒有提示有幾筆缺該 key。
- [ ] 重複元素：超過安全整數的數字會失去精度而被誤判為重複。
- [ ] 編輯輸入後、再按「檢查」前，舊結果仍留在畫面。
- [ ] 三顆複製按鈕的無障礙名稱都是「複製」；內容為空時按複製仍顯示「已複製 ✓」；複製失敗時畫面沒反應。
- [ ] 結果區沒有 `aria-live`，結果出現時螢幕報讀不會唸。
- [ ] cookie 結果表用 `word-break: break-all`，key 欄與狀態欄也會任意斷字。
- [ ] `TextArea` 用元素選擇器覆寫 `CopyButton` 的透明度，之後按鈕改結構會悄悄失效。

## 測試

- [ ] 沒有元件或瀏覽器層級的測試，目前只有 `src/lib/` 的單元測試。
- [ ] `parseArrayInput('')` 沒有測試（元件先擋掉了空字串）。
