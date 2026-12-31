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

- [ ] 安裝 `@react-router/dev`（dev）、`@react-router/node`；移除 `@vitejs/plugin-react`。
- [ ] `site.config.ts`：`export const BASE = '/ChrisSu/'`。
- [ ] `vite.config.ts` 改用 `reactRouter()`；新增 `vitest.config.ts`（不含 `reactRouter()`）。
- [ ] `react-router.config.ts`：`appDirectory: 'src'`、`basename: BASE`、`ssr: false`、`prerender` 先列靜態路徑。
- [ ] `src/root.tsx`（`Layout`、`App`、`ErrorBoundary`、`HydrateFallback`）、`src/entry.client.tsx`、`src/routes.ts`、`src/routes/*`。
- [ ] 刪除 `index.html`、`src/main.tsx`、`src/App.tsx`、`src/App.test.tsx`、`src/components/ErrorBoundary.tsx`。
- [ ] 各區的 layout 由 `<Routes>` 改成 `<Outlet>`。
- [ ] `package.json` scripts、`.gitignore`（`.react-router/`）、`tsconfig`。
- [ ] 驗證：`npm run dev` 可開、`npm run build` 產出各靜態頁的 HTML。

### 任務 2：資料載入與找不到

- [ ] `src/lib/sitePaths.ts`：`allPaths(): string[]`，由 projects、notes、tools、相簿 id 產生；`prerender` 用它。先寫測試。
- [ ] 專案頁、筆記頁的 `loader` 讀 markdown；元件改用 `loaderData`。
- [ ] 不存在的 slug：以索引判斷，存在才取資料；確認直接開啟與站內點擊都顯示找不到（審查重點 1）。**行不通就停下來回報。**
- [ ] 大類、分類、相簿、工具的不存在改為就地顯示找不到；`*` 路由整頁找不到。

### 任務 3：每頁的 head

- [ ] `src/lib/noteDescription.ts`：`noteDescription(markdown, fallback): string`。先寫測試。
- [ ] `src/components/PageMeta.tsx`：`{ title?, description?, path }`，輸出 title、description、og、canonical。
- [ ] 各路由套用；`root.tsx` 不重複輸出 description 與 og。

### 任務 4：主題

- [ ] `<head>` 行內 script 先設 `data-theme`。
- [ ] `useTheme` 改成掛載後同步，且不覆蓋已存的值。
- [ ] 導覽列的主題按鈕第一次渲染與 HTML 一致。

### 任務 5：Lightbox 掛載後才開啟

- [ ] `AlbumDetail` 掛載後才依 `?photo=` 顯示；調整 `AlbumDetail.test.tsx`。

### 任務 6：站內連結

- [ ] 6 處 markdown 連結改成 `/…`；`MarkdownArticle` 對 `/` 開頭用 `<Link>`。
- [ ] `projects.test.ts` 的連結規則、`docs/content-guide.md`。

### 任務 7：舊連結轉址

- [ ] `src/lib/legacyHash.ts`：`legacyHashToPath(hash): string | null`。先寫測試。
- [ ] `<head>` 行內 script 使用同一份邏輯。

### 任務 8：build 後處理、preview、CI

- [ ] `scripts/postbuild.mjs`：`404.html`、搬移、檢查、`sitemap.xml`、`robots.txt`。
- [ ] `npm run preview` 模擬 GitHub Pages。
- [ ] `.env.example`；`ci.yml` 的 `publish_dir` 與 `VITE_SITE_ORIGIN`。

### 任務 9：測試與文件

- [ ] `NavigationBar` 元件測試（目前項目）。
- [ ] `my-app/README.md`、`todo.md`。

### 任務 10：驗收與上線

- [ ] 依 spec 的驗收清單在瀏覽器逐項確認。
- [ ] 獨立審查者讀整個分支；修正 Critical 與 Important。
- [ ] push、開 PR、CI 通過後 merge、線上驗收。

## 決定紀錄

（實作中偏離計畫或 spec 的決定記在這裡。）
