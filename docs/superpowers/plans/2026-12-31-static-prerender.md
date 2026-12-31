# 每頁預先渲染成靜態 HTML：實作計畫

**Spec：** `docs/superpowers/specs/2026-12-31-static-prerender.md`

**目標：** 改用 React Router v8 framework 模式，build 時為每一頁產生含內文與各自 head 的 HTML，部署在 GitHub Pages 的 `/ChrisSu/` 下。

**執行方式：** 在同一個對話內逐項實作；每個任務結束時 lint、typecheck、test、build 全過才 commit。全部完成後請獨立審查者讀整個分支。

## 全域限制

- 分支 `feat/static-prerender`，一個 PR。
- 子路徑只定義在 `my-app/site.config.ts` 的 `BASE = '/ChrisSu/'`；其他地方用 `import.meta.env.BASE_URL`。
- 網域來自 `VITE_SITE_ORIGIN`，沒設定時 build 仍成功。
- `ssr: false`：任何路由不得有 `action`、`headers`。
- 不新增 spec 以外的依賴。
- 既有元件測試（`MemoryRouter`）要維持通過。

## 審查重點

實作的測試不容易涵蓋、最可能出事的五件事：

1. 直接開啟不存在的筆記或專案網址，顯示「找不到」而不是「載入失敗」。
2. 帶結尾斜線與不帶的網址都能 hydration，console 沒有錯誤。
3. 深色模式重新整理不閃白，且不會把存好的 `dark` 蓋掉。
4. 舊連結 `#/…` 轉址後停在正確頁面，不會循環。
5. 直接開啟 `?photo=N` 不報 hydration 錯誤。

## 任務

### 任務 1：骨架

- [x] 安裝 `@react-router/dev`（dev）、`@react-router/node`；移除 `@vitejs/plugin-react`。
- [x] `site.config.ts`：`export const BASE = '/ChrisSu/'`。
- [x] `vite.config.ts` 改用 `reactRouter()`；新增 `vitest.config.ts`（不含 `reactRouter()`）。
- [x] `react-router.config.ts`：`appDirectory: 'src'`、`basename: BASE`、`ssr: false`、`prerender` 先列靜態路徑。
- [x] `src/root.tsx`（`Layout`、`App`、`ErrorBoundary`、`HydrateFallback`）、`src/entry.client.tsx`、`src/routes.ts`、`src/routes/*`。
- [x] 刪除 `index.html`、`src/main.tsx`、`src/App.tsx`、`src/App.test.tsx`、`src/components/ErrorBoundary.tsx`。
- [x] 各區的 layout 由 `<Routes>` 改成 `<Outlet>`。
- [x] `package.json` scripts、`.gitignore`（`.react-router/`）、`tsconfig`。
- [x] 驗證：`npm run dev` 可開、`npm run build` 產出各靜態頁的 HTML。

### 任務 2：資料載入與找不到

- [x] `src/lib/sitePaths.ts`：`allPaths(): string[]`，由 projects、notes、tools、相簿 id 產生；`prerender` 用它。先寫測試。
- [x] 專案頁、筆記頁的 `loader` 讀 markdown；元件改用 `loaderData`。
- [x] 不存在的 slug：以索引判斷，存在才取資料；確認直接開啟與站內點擊都顯示找不到（審查重點 1）。**行不通就停下來回報。**
- [x] 大類、分類、相簿、工具的不存在改為就地顯示找不到；`*` 路由整頁找不到。

### 任務 3：每頁的 head

- [x] `src/lib/noteDescription.ts`：`noteDescription(markdown, fallback): string`。先寫測試。
- [x] `src/components/PageMeta.tsx`：`{ title?, description?, path }`，輸出 title、description、og、canonical。
- [x] 各路由套用；`root.tsx` 不重複輸出 description 與 og。

### 任務 4：主題

- [x] `<head>` 行內 script 先設 `data-theme`。
- [x] `useTheme` 改成掛載後同步，且不覆蓋已存的值。
- [x] 導覽列的主題按鈕第一次渲染與 HTML 一致。

### 任務 5：Lightbox 掛載後才開啟

- [x] `AlbumDetail` 掛載後才依 `?photo=` 顯示；調整 `AlbumDetail.test.tsx`。

### 任務 6：站內連結

- [x] 6 處 markdown 連結改成 `/…`；`MarkdownArticle` 對 `/` 開頭用 `<Link>`。
- [x] `projects.test.ts` 的連結規則、`docs/content-guide.md`。

### 任務 7：舊連結轉址

- [x] `src/lib/legacyHash.ts`：`legacyHashToPath(hash): string | null`。先寫測試。
- [x] `<head>` 行內 script 使用同一份邏輯。

### 任務 8：build 後處理、preview、CI

- [x] `scripts/postbuild.mjs`：`404.html`、搬移、檢查、`sitemap.xml`、`robots.txt`。
- [x] `npm run preview` 模擬 GitHub Pages。
- [x] `.env.example`；`ci.yml` 的 `publish_dir` 與 `VITE_SITE_ORIGIN`。

### 任務 9：測試與文件

- [x] `NavigationBar` 元件測試（目前項目）。
- [x] `my-app/README.md`、`todo.md`。

### 任務 10：驗收與上線

- [x] 依 spec 的驗收清單在瀏覽器逐項確認。
- [x] 獨立審查者讀整個分支；修正 Critical 與 Important。
- [ ] push、開 PR、CI 通過後 merge、線上驗收。

## 決定紀錄

- build 後處理不寫成獨立的 `.mjs`，改成 `scripts/postbuild.ts` 並由 `react-router.config.ts` 的 `buildEnd` 呼叫。原因：這樣可以直接用 `BASE` 與 `allPaths()`，不用另外想辦法讓 Node 讀 TS 的資料檔；也能寫單元測試。
- 新增開發依賴 `@types/node`（spec 沒列）。原因：`scripts/` 與設定檔用到 Node 內建模組，TypeScript 6 預設不再自動載入型別，納入型別檢查就需要它。若不接受，替代作法是把這些檔案排除在型別檢查之外。
- 移除 `tsconfig.node.json`，設定檔與腳本併入 `tsconfig.json`。原因：`sitePaths.ts` 同時被兩個專案引用會衝突，分兩份設定沒有好處。
- 相簿 id 另外放在 `src/data/albumIds.ts`（spec 已預告），由 `sitePaths.test.ts` 檢查與 `photos.ts` 一致。
- `preview` 用 `scripts/preview.mjs`（只用 Node 內建模組），`vite preview` 做不到 GitHub Pages 的 404 與結尾斜線規則。
- 相簿頁與工具頁的 description 用各自資料裡的描述，不是 spec 寫的全站那句。原因：資料本來就有，比全站那句更準確。
- 專案頁與筆記頁在瀏覽器端由 `clientLoader` 自己讀 markdown，不抓 build 產生的 `.data` 檔（最終審查抓到的問題）。原因：GitHub Pages 把網址轉成有結尾斜線的版本後，React Router 會去抓 `<路徑>/_.data`，build 只產生 `<路徑>.data`，按上一頁回到直接開啟的頁面時會 404 而顯示找不到。代價：markdown 會打包進瀏覽器端的延遲載入 chunk（與改版前相同）。

## 最終審查

由沒看過實作過程的審查者讀整個分支。

- 已修（Critical）：上一頁回到直接開啟的筆記或專案頁顯示找不到。`routes/content-loaders.test.ts` 先失敗後通過。
- 已修（Important）：`loader` 讀不到檔案時回傳空字串，build 的檢查擋不住空白頁。改成丟錯。
- 已修（Minor）：各區底下更深的不存在路徑改在該區 layout 顯示；補 Lightbox 的預先渲染測試；`preview.mjs` 改用 `site.config.ts` 的子路徑。

留著沒做的小問題：

- 工具同時列在 `data/tools.ts` 與 `routes.ts`，只加其中一邊不會被擋下（README 有寫兩步）。
- 預先渲染的 HTML 裡站內連結沒有結尾斜線，不執行 JS 的爬蟲每跳一頁會多一次 301。canonical 與 sitemap 是對的。
- 「不存在的網址」「不存在的相簿」沒有自動化測試，靠瀏覽器驗收。
- 深色模式不閃白只驗了結果狀態，沒有量第一次繪製。
