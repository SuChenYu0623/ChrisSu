# 瘦身與部署整理

日期：2026-12-25
來源：`todo.md` 的「瘦身與部署整理」一節

## 為什麼做

評估時發現 production build 有 12 MB、343 個檔案，主 bundle 596 kB；專案裡留著沒在用的依賴、元件、圖檔與 Create React App 的殘留；而且 lint 或測試失敗時網站照樣會部署。這些不影響訪客看到的功能，但面試官與同行會看 repo，也會讓之後的維護一直踩到。

## 目標

- 打包只包含實際用到的東西，首頁不需要先下載筆記與工具頁的程式。
- repo 裡沒有無人引用的依賴、元件、圖檔。
- 檢查沒過就不部署。

## 不做

- 相片縮圖與圖片壓縮（需要新的圖片處理依賴）。
- 自訂網域、Actions 用 commit SHA 固定版本、`og:image` 改絕對網址（需要寫死正式站網址，另案決定）。
- 任何畫面或行為的改變。這一輪結束後，四個頁面看起來與操作起來要和現在一樣。
- `todo.md` 其他各節。

## 不能發生的事

- 筆記的 code block 失去語法上色，或深色模式的上色失效。
- 合併後網站無法部署。

## 做法選擇

| 項目 | 考慮過的做法 | 決定 |
|---|---|---|
| 部署流程 | (a) CI 與 Deploy 合併成一個 workflow，deploy 接在 check 之後；(b) 改用 GitHub 官方 Pages 部署 | (a)，Chris 決定。不需要改 GitHub 上的設定 |
| 移除項目 | 沒用的依賴、`DefaultImage`、沒用到的圖、Gamja Flower 字型連結 | 四項全部移除，Chris 決定 |
| shiki | (a) 改用 `shiki/core`，只載入列出的語言與兩個主題，regex 引擎改用 JavaScript 版；(b) 換別的 highlighter | (a)。同一個套件、輸出格式不變，不用動 `CodeBlock` 與深色模式的 CSS |
| 頁面拆分 | (a) 四個頁面用 `React.lazy` 延遲載入；(b) 手動設定 chunk | (a)。React 內建、改動最小 |
| Node 版本 | 22 或 24 | 24。本機已是 24，維護期較長 |

## 設計

### 移除

- 依賴：`react-syntax-highlighter`、`@types/react-syntax-highlighter`、`gh-pages`。
- `package.json` 的 `deploy` script，以及 README「部署」一節的手動部署說明。
- `src/components/DefaultImage.tsx`、`DefaultImage.module.css`。
- `src/images/` 下除了 `BG.jpg` 以外的 14 張圖。
- `index.html` 載入 Gamja Flower 的 `<link>`。
- `public/logo192.png`、`logo512.png`、`favicon.ico`：Create React App 的 React 標誌，`index.html` 沒有引用，只有 `manifest.json` 提到。**這三個檔案不在先前確認的移除清單內，隨本文件一併請 Chris 核可。**
- `data/profile.ts` 的 `programLanguages` 與 `Profile` 型別上的對應欄位：About 的 Languages 改讀 `skillGroups` 裡的 Languages 那一組，畫面顯示的內容不變。
- 本機分支 `feature/site-redesign`、`feature/bugfix-and-tools-redesign`（都已合併）。遠端分支不動。

### 修正殘留

- `public/manifest.json`：`name` 與 `short_name` 改為網站名稱，`icons` 改指向 `home_icon.jpg`（512×512）。

### 依賴升級

- `react-router-dom` 升到 6.30.x（同一個大版本，不改用法）。
- 完成後 `npm audit --omit=dev` 不應再有 high 等級的項目；若還有，列出來源並回報，不為了清零而加 `overrides`。

### shiki

`src/lib/shiki.ts` 改用 `shiki/core` 的 `createHighlighterCore`，搭配 JavaScript regex 引擎。語言清單維持現在的 11 種，主題維持 `github-light` 與 `github-dark`；語言與主題各自以動態 import 載入。`getHighlighter()` 的回傳值對 `CodeBlock` 而言用法不變（`getLoadedLanguages`、`codeToHtml`）。

### 頁面延遲載入

`App.tsx` 的四個頁面改用 `React.lazy`，外層包一個 `Suspense`。載入中不顯示任何東西（fallback 為 `null`），避免閃一下載入文字。導覽列不延遲。

### 部署流程

- `ci.yml` 改名為「CI」不變，內含兩個 job：
  - `check`：lint、typecheck、test、build，在 PR 與 push master 時執行。
  - `deploy`：`needs: check`，只在 push master 時執行；重新 build 並用現有的 `peaceiris/actions-gh-pages@v4` 推到 `gh-pages` 分支。只有這個 job 有 `contents: write`。
- 刪除 `deploy.yml`。
- 兩個 job 的 Node 版本改為 24。

### 文件

- README：移除手動部署說明、部署一節改寫成新的流程、專案結構中 PhotoPage 與 components 的描述照實修正。
- `todo.md`：這一輪完成的項目勾掉或移除，新發現的問題補上。

## 留給實作者決定

- shiki 語言與主題的 import 寫法細節，只要 build 後沒被用到的語言不出現在 `dist`。
- `deploy` job 是重新 build 還是用 artifact 傳遞 `check` 的產出。
- commit 的切分，原則是一個邏輯改動一個 commit。

## 驗收

- `npm run lint`、`npm run typecheck`、`npm run test`、`npm run build` 全過，build 沒有「chunk 大於 500 kB」的警告。
- 回報瘦身前後的 `dist` 大小、檔案數、首頁載入的 JS 大小。瘦身前為 12 MB、343 個檔案、主 bundle 596 kB（gzip 188 kB）。
- `grep` 確認被移除的依賴、元件、圖檔在 `src/`、`index.html`、`package.json`、README 沒有殘留引用。
- 瀏覽器實測（淺色與深色）：四個頁面都能進入；`python-commands` 筆記的 code block 有上色、`javascript-commands` 的無語言區塊正常；兩個工具可用；相簿 Lightbox 可開。console 沒有錯誤。
- PR 上 `check` job 通過、`deploy` job 被略過。合併後的部署要等 Chris merge 才能驗證，merge 後確認 `deploy` job 成功且網站可開。
