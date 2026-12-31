# 每頁預先渲染成靜態 HTML

日期：2026-12-31

## 為什麼做

現在的網址是 `…/ChrisSu/#/notes/work/ai-applications`。`#` 後面的部分不會送到伺服器，所以：

- 搜尋引擎把整個站當成一頁，筆記與專案頁不會被個別收錄。
- 把某一頁的連結貼到 LinkedIn、LINE，預覽永遠是首頁的標題與描述。
- 不執行 JS 的爬蟲看不到任何內文。

這個站的用途是履歷與作品集，專案頁會被當成附件貼給別人，所以每一頁要能被單獨連結、單獨預覽、單獨收錄。

## 目標

1. 每一頁有自己的網址（沒有 `#`），直接開啟或重新整理都能看到那一頁。
2. build 時為每一頁產生一份 HTML，裡面有那一頁的內文、`<title>`、description 與 `og` 標籤。
3. 舊的 `#/…` 連結仍然能用，會自動轉到新網址。
4. 產生 `sitemap.xml`。
5. 正式站網址不寫死在程式碼裡。
6. 繼續部署在 GitHub Pages 的 `/ChrisSu/` 子路徑下，執行時不需要伺服器。

## 不做

- 不改頁面的內容、文案與視覺設計。
- 不在 build 時做程式碼上色（維持載入後才上色，HTML 裡先放未上色的程式碼）。
- 不換部署方式（仍用 `peaceiris/actions-gh-pages` 推到 `gh-pages` 分支）。
- 不處理自訂網域。
- 不為了這次改動重寫既有元件的內部邏輯，只改它們取得資料與路由的方式。例外是下面明講的兩處：主題切換與 Lightbox 的開啟時機。
- 不做「用網址直接連到筆記的某個小標」。`todo.md` 的 HashRouter 那一項要拆開，這一半留著不勾。

## 不能發生的事

- 上線後任何現有頁面打不開，或舊的 `#/…` 連結變成死連結。
- 預先渲染出來的 HTML 與瀏覽器接手後的畫面不一致而報 hydration 錯誤。
- 某一頁漏了預先渲染卻沒人發現（必須由 build 自己擋下）。

## 考慮過的做法

| 做法 | 內容 | 取捨 |
|---|---|---|
| 1. 只修表面 | 維持 `#/…`，`og:image` 改絕對網址，切頁時用 JS 改標題 | 最小，但每頁仍沒有自己的網址，分享預覽與收錄都沒解決 |
| 2. 每頁一份 HTML 外殼 | 改 `BrowserRouter`，build 後用腳本複製 `index.html` 並換掉 head | 不用新依賴；分享預覽正確，但 HTML 沒有內文，非 Google 的爬蟲看不到 |
| 3. 整站預先渲染（採用） | 改用 React Router 的 framework 模式，build 時把每一頁連內文渲染成 HTML | 主流做法，內文在 HTML 裡；要重搭進入點與路由，新增兩個官方套件 |

使用者選擇做法 3。選 React Router 的 framework 模式而不是 Astro 或 Next.js，是因為 `react-router` 已經是 v8，現有元件、`Link`、hooks 都能沿用，不用換框架。

## 已驗證的事實

在專案外用最小範例（`react-router` 8.5.5、`@react-router/dev` 8.5.5、Vite 8）實際 build 過：

- `react-router.config.ts` 設 `ssr: false`、`basename: '/ChrisSu/'`、`prerender: [...]`，Vite 設 `base: '/ChrisSu/'`，可以成功 build。
- 被 `prerender` 列到的路徑，其路由可以用 `loader`，並在 build 時執行；`loader` 裡可以用 `import.meta.glob(..., { query: '?raw' })` 讀 markdown。
- 產出的 HTML 含巢狀 layout 與 loader 取得的內文；元件裡直接寫的 `<title>`、`<meta>`（React 19）會進到 `<head>`。
- **輸出目錄的配置**：預先渲染的檔案在 `build/client/ChrisSu/<路徑>/index.html` 與 `build/client/ChrisSu/<路徑>.data`；資源檔在 `build/client/assets/`；`/` 有預先渲染時，SPA fallback 是 `build/client/index.html`。HTML 內引用資源的網址是 `/ChrisSu/assets/…`。也就是說部署前必須把 `build/client/ChrisSu/` 的內容搬到 `build/client/` 這一層。
- 不需要 `@vitejs/plugin-react` 也能 build。
- `ssr: false` 時所有路由都不能有 `action`、`headers`。

官方文件沒有寫、要在實作時實測的：

- GitHub Pages 對沒有結尾斜線的網址（`/ChrisSu/notes/work/x`）會 301 到有斜線的版本；要確認轉址後 hydration 正常。
- `.data` 檔在子路徑下的請求網址是否與搬移後的位置對得上。

## 設計

### 套件

- 新增 `@react-router/dev`（開發依賴）與 `@react-router/node`（build 時渲染需要）。兩者都是 React Router 官方套件，版本跟著 `react-router` 8.5.x。
- 移除 `@vitejs/plugin-react`，由 `@react-router/dev/vite` 的 `reactRouter()` 取代。
- vitest 另外用 `vitest.config.ts`，不載入 `reactRouter()`。

### 目錄

`appDirectory` 設為 `src`，現有的 `components/`、`pages/`、`data/`、`lib/`、`hooks/`、`styles/` 位置不動。

新增或取代的檔案：

| 檔案 | 用途 |
|---|---|
| `react-router.config.ts` | `appDirectory`、`basename`、`ssr: false`、`prerender` |
| `src/root.tsx` | 取代 `index.html` 與 `App.tsx`：`<html>` 外殼、全站樣式、導覽列、`ErrorBoundary`、`HydrateFallback` |
| `src/entry.client.tsx` | 取代 `main.tsx`；保留 `vite:preloadError` 重新載入的處理 |
| `src/routes.ts` | 路由表 |
| `src/routes/*.tsx` | 各路由的模組（很薄：`loader` 加上呼叫既有的頁面元件） |
| `src/components/PageMeta.tsx` | 每頁的 `<title>`、description、`og` 標籤、canonical |
| `scripts/postbuild.mjs` | 整理輸出目錄、產生 `404.html` 與 `sitemap.xml`、檢查每頁都有預先渲染 |

移除：`index.html`、`src/main.tsx`、`src/App.tsx`、`src/components/ErrorBoundary.tsx`（改用 `root.tsx` 匯出的 `ErrorBoundary`，保留同樣的訊息與「重新載入」按鈕）。

### 路由

現有的巢狀 `<Routes>` 一對一搬到 `routes.ts`：

| 網址 | 內容 | 備註 |
|---|---|---|
| `/` | About 頁 | 首頁直接顯示 About，不再轉址 |
| `/projects` | 專案總覽 | |
| `/projects/:category` | 大類頁 | |
| `/projects/:category/:slug` | 專案頁 | `loader` 讀 markdown |
| `/notes` | 筆記總覽 | 與下兩項共用含側欄的 layout |
| `/notes/:category` | 分類頁 | |
| `/notes/:category/:slug` | 筆記頁 | `loader` 讀 markdown |
| `/tools` | 工具總覽 | 與下兩項共用含側欄的 layout |
| `/tools/cookie-diff`、`/tools/duplication-check` | 兩個工具 | |
| `/photos` | 相簿總覽 | |
| `/photos/:albumId` | 相簿頁 | `?photo=N` 開啟 Lightbox 的行為不變 |
| `*` | 「找不到這個頁面」加回首頁的連結 | |

與現況不同的行為（都是這次設計的決定）：

- 首頁網址從 `/introduction` 變成 `/`。導覽列的 About 與 logo 連到 `/`。不保留 `/introduction` 這個路徑：過去對外的連結都是 `#/introduction`，由舊連結轉址處理。
- 不存在的路徑現在會導回首頁；改成顯示「找不到這個頁面」。原因是 GitHub Pages 對這類網址回的是 HTTP 404，畫面應該一致。
- 不存在的大類、筆記分類、相簿、工具現在用 `<Navigate>` 轉址，也改成顯示找不到。不存在的專案與筆記現在已經是就地顯示找不到，維持。

找不到的畫面出現在哪裡：

- 網址落在 `/projects`、`/notes`、`/tools`、`/photos` 底下時，在該區的 layout 裡顯示（保留導覽列與側欄）。
- 其他網址顯示整頁的「找不到這個頁面」加回首頁的連結。
- 「找不到」與「載入失敗」要分得出來：前者不能顯示成「頁面載入失敗…重新載入」。

實作時要先驗證的風險：`ssr: false` 下 `loader` 只在 build 時執行。使用者直接開啟或站內點到不存在的 slug 時，瀏覽器會去抓不存在的 `.data` 檔。要確保這種情況顯示的是找不到而不是載入失敗；作法上可以先用索引（`data/projects.ts`、`data/notes.ts`）判斷存不存在，存在才去取 `loader` 的資料。這一點在搭好骨架後第一個驗證，行不通就停下來回報。

### 資料載入

- 專案頁與筆記頁的 markdown 改由路由的 `loader` 讀取，元件從 `loaderData` 拿 `text`，移除 `useEffect` 裡的動態匯入。找不到對應的索引或檔案時 `loader` 丟出 404。
- 筆記側欄搜尋用的 `loadNoteTexts` 維持現在的作法（聚焦才載入），不改。
- `CodeBlock` 不改：HTML 裡是未上色的 `<pre>`，瀏覽器接手後才上色。

### 每頁的標題與描述

用 React 19 內建的 `<title>`、`<meta>`、`<link>`，包成 `PageMeta` 元件，不用 `meta` 匯出。

- `<title>`：`<頁面標題> | Chris Su`；首頁維持 `Chris Su's Personal Webpage`。
- description：專案頁用索引裡的 `summary`；大類頁用大類的 `description`；其他頁用現在全站的那句描述。
- 筆記頁的 description：取 H1 之後第一個引言（`>`）或段落，去掉 markdown 符號，截到 120 字。案例類筆記開頭都有一句引言，會用到它。沒有引言也沒有段落的筆記（目前兩篇 Cheatsheet）用「`<標題>`｜`<分類名稱>`筆記」。
- `index.html` 現有的 head 內容都要搬到 `root.tsx`：`lang="zh-Hant"`、viewport、`theme-color`、favicon、apple-touch-icon、manifest、`<noscript>` 的文字。原本寫死的 description 與 `og:*` 改由 `PageMeta` 輸出，不能重複出現。
- `og:title`、`og:description` 與上面相同；`og:type` 為 `website`；`og:image` 全站都用 `home_icon.jpg`。
- 有設定正式站網址時，另外輸出 `og:url`、`<link rel="canonical">`，`og:image` 用絕對網址。沒設定時這三者不輸出、`og:image` 用相對路徑。
- canonical 與 sitemap 的網址帶結尾斜線（與 GitHub Pages 實際回應的網址一致）。

### 正式站網址

- 用環境變數 `VITE_SITE_ORIGIN`，只放網域（例如 `https://<owner>.github.io`，不含路徑與結尾斜線）。完整網址由它加上子路徑組成。
- 子路徑 `/ChrisSu/` 只定義在一處（設定檔裡的一個常數，`vite.config.ts` 與 `react-router.config.ts` 共用）；程式與行內 script 一律從 `import.meta.env.BASE_URL` 取得，不再各自寫死。子路徑的大小寫要保持 `ChrisSu`。
- CI 在 build 步驟由 `github.repository_owner` 算出網域，只把 owner 轉成小寫，不寫死。
- 本機需要時放在 `.env.local`；新增 `.env.example` 說明這個變數。確認 `.env.local` 已在 `.gitignore`。
- 沒設定時 build 仍然成功，只是不產生 `sitemap.xml`、不輸出絕對網址，並印出一行提示。

### 主題切換

現在 `useTheme` 在初始化時讀 `localStorage` 與 `matchMedia`，build 時沒有這兩者，而且會造成 HTML 與瀏覽器接手後不一致。

- 在 `<head>` 放一小段行內 script，在畫面出現前依 `localStorage` 與系統設定設好 `data-theme`，避免閃爍。
- `useTheme` 改成 build 時與第一次渲染都不讀瀏覽器 API，掛載後才同步實際主題。
- 導覽列上會隨主題改變的部分（切換按鈕的圖示與名稱）要確保第一次渲染與 HTML 一致。
- 現在 `useTheme` 的 effect 每次主題改變都會寫回 `localStorage`。初始值改成固定預設後，要避免第一次 effect 把使用者存的 `dark` 蓋成預設值。

### Lightbox 的開啟時機

相簿頁現在在渲染時就依 `?photo=N` 決定要不要顯示 Lightbox。預先渲染的 HTML 沒有 query string，直接開啟帶 `?photo=` 的網址會造成 HTML 與瀏覽器接手後不一致。改成掛載後才依網址開啟 Lightbox；直接開啟這類網址時會先看到相簿格狀頁、隨即開啟，可以接受。其餘行為（開啟多一筆瀏覽紀錄、切換只取代、上一頁關閉）不變。

### 站內連結

- markdown 裡的站內連結從 `](#/notes/…)`、`](#/projects/…)` 改成 `](/notes/…)`、`](/projects/…)`。目前共 6 處。
- `MarkdownArticle` 對 `/` 開頭的連結改用 `<Link>`，才會帶上 `/ChrisSu/` 並在站內切頁。
- `docs/content-guide.md` 的連結寫法，以及 `projects.test.ts` 裡檢查站內連結的規則（它同時檢查筆記與專案的檔案）一併更新。

### 舊連結轉址

在 `<head>` 放一小段行內 script：網址的 hash 以 `#/` 開頭時，用 `location.replace` 轉到對應的新網址（`#/introduction` 與 `#/` 轉到首頁）。只在舊連結進來時作用一次。這個站不使用其他形式的 hash，所以不會與別的用途衝突。

### build 後處理（`scripts/postbuild.mjs`）

只用 Node 內建模組，依序做：

1. 把 `build/client/index.html`（SPA fallback）改名為 `build/client/404.html`。
2. 把 `build/client/ChrisSu/` 底下的內容搬到 `build/client/`，移除空的 `ChrisSu/`。
3. 檢查：`prerender` 清單裡的每個路徑都有對應的 `index.html`，而且專案頁與筆記頁的 HTML 含有該頁的標題。缺任何一頁就讓 build 失敗。
4. 有 `VITE_SITE_ORIGIN` 時，依清單產生 `sitemap.xml`，並在 `robots.txt` 加上 `Sitemap:` 一行。

`prerender` 的路徑清單與 sitemap 用同一個來源，由 `data/projects.ts`、`data/notes.ts`、`data/tools.ts` 與相簿資料算出來。`data/photos.ts` 有匯入圖片檔，設定檔可能無法直接匯入；遇到時把相簿的 id 清單拆到不含圖片匯入的檔案。

### 指令與 CI

- `npm run dev`：`react-router dev`。
- `npm run build`：`react-router build` 後接 `node scripts/postbuild.mjs`。
- `npm run typecheck`：先 `react-router typegen` 再 `tsc --noEmit`。`.react-router/` 加進 `.gitignore`，`tsconfig.json` 依官方作法加上型別目錄。
- 新增的 `react-router.config.ts`、`vitest.config.ts` 要納入型別檢查（現在 `tsconfig.node.json` 只含 `vite.config.ts`）。`scripts/` 底下是純 JS，由 eslint 檢查即可。
- `npm run preview`：改成能模擬 GitHub Pages 的方式（在 `/ChrisSu/` 下提供 `build/client`，找不到檔案時回 `404.html`）。優先用 `vite preview` 做到；做不到時用一支只依賴 Node 內建模組的小腳本，不新增套件。
- CI：`deploy` job 的 `publish_dir` 從 `my-app/dist` 改成 `my-app/build/client`，build 步驟加上 `VITE_SITE_ORIGIN`。`check` job 的 build 也會跑到 postbuild 的檢查。

### 測試

- 既有的 lib 與資料測試不變（連結規則除外）。
- 既有的元件測試（工具、複製按鈕、筆記總覽、側欄）用 `MemoryRouter`，預期不用改。
- `App.test.tsx` 隨 `App.tsx` 移除。它測的東西這樣接手：
  - 每頁都渲染得出來：`postbuild` 的檢查。
  - 導覽列標出目前項目：新增 `NavigationBar` 的元件測試（用 `MemoryRouter`）。
  - 不存在的路徑、不存在的相簿：能用元件測試涵蓋就寫（判斷邏輯在元件或純函式裡時），否則列入瀏覽器驗收。
- `AlbumDetail.test.tsx`：Lightbox 的案例保留，並配合「掛載後才開啟」調整。
- 新增單元測試：筆記 description 的擷取、路徑清單的產生、舊 hash 轉成新網址的對應規則（把規則寫成純函式，行內 script 由它產生或與它共用同一份邏輯）。

### 驗收

本機（用模擬 GitHub Pages 的 preview）：

1. 每一類頁面直接開啟與重新整理都正常，console 沒有 hydration 錯誤或警告。
2. 檢視原始碼：專案頁與筆記頁的 HTML 含內文、各自的 `<title>` 與 description。
3. 站內切頁不會整頁重新載入；markdown 裡的站內連結可以點。
4. 舊連結 `…/ChrisSu/#/projects/<大類>/<slug>` 會轉到新網址。
5. 不存在的網址顯示「找不到這個頁面」。
6. 主題切換：深色模式重新整理不會先閃一下淺色。
7. 上一輪做過的互動仍然正常：目錄高亮與點擊、複製按鈕、兩個工具、Lightbox 的上一頁行為、側欄搜尋。
8. `npm run lint`、`typecheck`、`test`、`build` 全過。

上線後：

9. 正式站上重複第 1、2、4、5 項，並確認帶與不帶結尾斜線的網址都能開。
10. `sitemap.xml` 可以開，列出所有頁面。

### 上線與還原

- 一個分支、一個 PR，依階段分成多個 commit（骨架與路由、資料載入與預先渲染、標題與描述、主題、連結與轉址、postbuild 與 CI、文件）。不拆成多個 PR，因為半套的中間狀態上線沒有價值，反而讓分享連結短暫失效。
- merge 前請一個沒看過實作過程的審查者讀整個分支。
- merge 後立刻做上線後的驗收。有問題時還原 merge commit，站會回到現在的 HashRouter 版本，舊連結不受影響。

### 文件

- `my-app/README.md`：技術組成、指令、目錄結構、部署說明。
- `docs/content-guide.md`：站內連結的寫法。
- `todo.md`：勾選 `og:image`、HashRouter 兩項；新增這次留下的待辦（如有）。

## 留給實作者決定

- `routes/` 底下各檔案的命名與拆法。
- `PageMeta`、路徑清單、description 擷取等函式的介面。
- `HydrateFallback` 的畫面（維持簡單）。
- 行內 script 的寫法，只要行為符合上面的描述。
