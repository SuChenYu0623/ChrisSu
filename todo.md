# TODO

來源：`worklog/2026-12-25-site-evaluation.md` 的全站評估，以及 PR #6 的程式碼審查。
已處理的項目不列在這裡。

## 瘦身與部署（PR #6 之後那一輪沒做完的）

- [x] 相簿原圖 200–370 KB 直接當縮圖（需要新增圖片處理依賴）。 → 新增 `vite-imagetools`，build 時產生 640px 寬的 WebP 縮圖（14–50 KB）；Lightbox 大圖仍用原圖。
- [x] `npm audit` 有 1 則 moderate（`minimatch`，來自 typescript-eslint 的間接依賴，不進正式站）。 → `npm audit fix`，只動 `package-lock.json`。
- [x] 手機高解析度螢幕上，640px 的縮圖在單欄版面會略軟。 → 格狀頁加 `srcset`（640 與 1280 兩種寬度），由瀏覽器依螢幕挑。
- [ ] markdown 渲染的共用 chunk 323 kB（gzip 約 100 kB），主要是 react-markdown 與 shiki core；筆記頁與專案頁共用，進這兩種頁面才會載入。
- [x] shiki 的 11 種語言在第一次顯示 code block 時全部載入，可改成用到才載入。 → 改成用到哪個語言才下載（`lib/shiki.ts`）。
- [x] `react-router` 6.x 全系列有 high 等級通報（open redirect、ReDoS、SSR hydration）。 → 升到 v8（套件從 `react-router-dom` 換成 `react-router`），`npm audit` 回報 0 則。
- [x] `brace-expansion` 的 high 通報來自開發工具的間接依賴，不進 production bundle；可用 `npm audit fix` 修（會連帶更新 lockfile 內其他套件）。 → 已跑 `npm audit fix`，只動到 lockfile。
- [x] `og:image` 是相對路徑，社群分享預覽抓不到圖。 → 網域由 CI 算出來放進 `VITE_SITE_ORIGIN`，build 時輸出絕對網址。
- [x] `actions/checkout`、`actions/setup-node` 升到 v7（Node 24）。
- [x] `peaceiris/actions-gh-pages@v4` 目前跑在 Node 24，沒有棄用警告；之後換部署方式時一併處理。 → 改用官方部署後不再使用。
- [ ] Actions 用 tag 而非 commit SHA 固定版本。（2027-01-03 決定先不做：改用官方部署後只剩 GitHub 自家的 actions；要做的話連 Dependabot 一起加。）
- [x] 評估改用 GitHub 官方 Pages 部署（`actions/deploy-pages`），不需要 `gh-pages` 分支與 `contents: write`。 → 已改用；`gh-pages` 分支不再更新。
- [x] `deploy` job 重新 build 一次，沒有沿用 `check` job 的產出。 → `check` 上傳 build 產出，`deploy` 直接部署那一份。
- [x] `ci.yml` 沒有 `concurrency`：連續兩次 push master 時，較早的部署可能晚完成而蓋掉較新的內容。 → 加上 workflow 層級的 `concurrency`，同分支的新 run 會取消舊的。
- [x] chunk 載入失敗時只會自動重新載入一次；持續失敗（離線、檔案真的壞掉）仍是整頁空白，沒有錯誤邊界。 → 加上 `ErrorBoundary`，持續失敗時顯示訊息與重新載入按鈕。
- [x] react-router 6.30 在開發模式會印兩則 v7 future flag 警告（production 不會）。 → 升到 v8 後這兩個行為已是預設，不再需要 flag。
- [ ] 沒有自訂網域。（需要先有網域。）
- [x] `ToolsPage.module.css` 的 `.col2` / `.col6` / `.col4` 是舊命名。 → 改名為 `.colKey` / `.colValue` / `.colStatus`。
- [ ] `public/home_icon.jpg` 同時當 favicon、apple-touch-icon 與 manifest 圖示，沒有各尺寸的版本。

## 內容

- [ ] 待寫的筆記題目（原本只有「待補」的 31 篇已移除，要寫時照 `docs/content-guide.md` 的格式加回來）：
  - Cheatsheet（格式見 `docs/content-guide.md` 的「速查類的格式」；2027-01-03 移除沒寫完的兩篇，分類要在 `notes.ts` 加回來）：Python 常用指令、JavaScript 常用指令、Pandas & Numpy、MSSQL 速查、PostgreSQL 速查、Elasticsearch 速查、Docker / docker-compose、gcloud / gsutil、Redis 指令、Git 速查
  - Crawling：爬蟲系統架構：排程 → 抓取 → 資料流、Python 爬蟲工具選擇：requests / httpx / curl-cffi、Scrapy 實戰心得、Playwright 反偵測技巧、JS F12 inline 爬蟲技巧、逆向解密、RabbitMQ 在爬蟲流程的角色
  - Backend & System Design：FastAPI 基礎與心得、RabbitMQ：交換器 / queue / ack 策略、Redis：cache / rate limit / 分散式鎖、Postgres vs Elasticsearch：什麼用什麼、Docker compose 多服務組合
  - Frontend：React HOOK 整理、Next.js App Router 心得、Chrome Extension 開發筆記
  - DevOps & Cloud：Docker / docker-compose 從零到部署、GCP Cloud Run 實戰、GCS 檔案管理模式、Gemini / Vertex AI API 整合
  - Workflow：Spec-driven dev with Claude：完整流程、Code review prompt 模板、跟 AI 協作的反模式、Plan / spec 文件的長期維護
- [x] Tools 只有 2 個，跟新定位關係不大：決定要不要整頁拿掉。 → 2026-12-31 整頁移除。
- [ ] Photos 只有 1 本相簿 6 張。
- [x] 首頁的「4 年 5 個月」是靜態文字（Hero 說明與 About 卡片各一處），要手動更新。 → 由經歷的起訖年月算出來，瀏覽器接手後用當下日期再算一次。
- [ ] 待寫的專案頁（暫緩，2026-12-26 決定先不做）：
  - 資料擷取：App 商店評論收錄、求職網站收錄、電商數據收錄（前公司）、以 Chrome Extension 當 worker 的新聞爬蟲（個人）
- [ ] 某個大類的專案頁都寫完後，移除該大類的總覽筆記與 `projects.ts` 的 `overviewNotePath`。
- [ ] 專案清單仍要維護 `data/projects.ts` 和 `.md` 兩處（漏掉會被 `projects.test.ts` 擋下）。
- [ ] About 頭像是貓圖，以履歷用途辨識度低。

## SEO 與架構

- [x] HashRouter 加上全站共用同一個 `<title>`，筆記不會被搜尋引擎個別收錄。 → 改用 React Router framework 模式，build 時為每一頁產生含內文與各自 head 的 HTML，並產生 `sitemap.xml`。
- [x] 無法用網址直接連到筆記或專案頁的某個小標。 → 小標旁邊有 `#` 連結，目錄點了會更新網址；站內連結可以加 `#<小標>`，測試會檢查小標存在。
- [x] 程式碼區塊在預先渲染的 HTML 裡是未上色的，瀏覽器接手後才上色。 → build 時先上色好放進 HTML；直接開啟的頁面不再下載上色用的程式，站內切頁才在瀏覽器端上色。
- [ ] 全站的 `og:image` 都是同一張頭像，沒有各頁自己的預覽圖。
- [x] 筆記清單仍要維護 `data/notes.ts` 和 `.md` 兩處（漏掉會被 `notes.test.ts` 擋下，但還是兩處）。 → 2027-01-03 評估後維持兩處（自動產生要嘛讓瀏覽器載入所有筆記全文，要嘛多一段 build 時產生清單的程式）；補上測試確認兩邊標題一致。
- [ ] 相片寬高要手寫在 `data/photos.ts`（`vite-imagetools` 的 `as=metadata` 可以取得，還沒用）。

## 視覺與 UX

- [x] About / Projects / Notes / Photos 四頁的內容寬度與對齊方式不一致。 → 導覽列與每一頁的外框統一成 1100px（`--app-page-width`），文字欄最寬 800px、從外框左緣開始。
- [x] 筆記 H1 下方有兩條分隔線疊在一起。 → 拿掉 H1 的底線，保留第一個 H2 上方那一條。
- [x] 筆記側欄搜尋只比對標題。 → 點進搜尋框時載入筆記原文，內文符合的項目下方顯示一行前後文。
- [x] 筆記總覽卡片每類只列 5 篇，沒有「看全部」的提示。 → 超過 5 篇時顯示「還有 N 篇 →」。
- [x] Lightbox 用 `replace` 寫網址，按瀏覽器上一頁不會關閉 Lightbox，而是離開相簿。 → 開啟時新增一筆瀏覽紀錄，切換照片只取代該筆。
- [x] 錯誤訊息用主色橘色，`tokens.css` 沒有 danger 類的顏色。 → 新增 `--app-danger`，工具頁的錯誤訊息與複製失敗改用它。
- [x] `TextArea` 的 textarea 沒有把全域的 `border-radius` 歸零，上方兩角可能露出外框底色（未實測）。 → 已歸零並實測。
- [ ] 實體手機沒有實測過（PR #9 用 390px 寬的 iframe 看過專案頁，沒有橫向溢出）。

## 筆記頁（PR #6 審查的小問題）

- [x] 內容短到不能捲動的筆記，目錄沒有任何一項高亮。 → 沒有任何小標被標記時標出第一項。
- [x] 最後一個標題在頁尾捲不到頂時，目錄高亮會停在前一項。 → 捲到頁尾時高亮最後一項。
- [x] 標題含行內格式（反引號、粗體）時，目錄顯示原始 markdown 符號；`## Title ##` 顯示成「Title ##」。
- [x] 標題只有符號時 id 為空字串，點目錄沒反應。 → 改用 `section-<行號>`。
- [x] 目錄點擊後焦點不會移到標題；捲動動畫沒有尊重 `prefers-reduced-motion`；目前項目沒有 `aria-current`。
- [x] code block 語言名含符號會被截斷（`c++` → `c`、`shell-session` → `shell`）。
- [x] HTML 區塊裡的 `## ` 會變成點了沒反應的目錄項。

## 工具頁（PR #6 審查的小問題）

- [x] cookie：`=abc` 這種沒有 key 的項目會產生一列空 key。
- [x] cookie：以換行分隔的輸入會被當成一個 key；不支援 `Cookie: ` 標頭前綴或 DevTools 表格格式。
- [x] 重複元素：物件 key 順序不同不算重複；`NaN`、`Infinity` 會和 `null` 視為相同。
- [x] 重複元素：不支援巢狀 key（`a.id`）；指定 key 時沒有提示有幾筆缺該 key。
- [x] 編輯輸入後、再按「檢查」前，舊結果仍留在畫面。
- [x] 三顆複製按鈕的無障礙名稱都是「複製」；內容為空時按複製仍顯示「已複製 ✓」；複製失敗時畫面沒反應。
- [x] 結果區沒有 `aria-live`，結果出現時螢幕報讀不會唸。
- [x] cookie 結果表用 `word-break: break-all`，key 欄與狀態欄也會任意斷字。
- [x] `TextArea` 用元素選擇器覆寫 `CopyButton` 的透明度，之後按鈕改結構會悄悄失效。 → 改成 `CopyButton` 的 `prominent` prop。

## 測試

- [x] 沒有元件層級的測試，目前只有 `src/lib/` 的單元測試。 → 用 jsdom + Testing Library 補上路由、兩個工具、複製按鈕、相簿 Lightbox、筆記總覽的元件測試。
- [ ] 沒有真實瀏覽器層級的測試：捲動位置、目錄高亮、CSS 實際呈現仍要手動驗（jsdom 測不到）。
- [x] `parseArrayInput('')` 沒有測試（元件先擋掉了空字串）。
