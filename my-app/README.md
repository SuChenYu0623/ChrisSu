# ChrisSu 個人網站

蘇禎佑（Chris Su）的個人網站，定位是 AI 應用 / 數據工程，部署於 [https://suchenyu0623.github.io/ChrisSu](https://suchenyu0623.github.io/ChrisSu)。

## 技術棧

- Vite 8 + React 19 + TypeScript 6（strict）
- CSS Modules + CSS variables（design tokens）
- React Router 8 framework 模式：build 時把每一頁預先渲染成靜態 HTML（`ssr: false` + `prerender`），執行時不需要伺服器
- ESLint 9（flat config）+ Prettier 3
- Vitest（`src/lib/` 的單元測試、`src/data/` 的資料一致性測試，以及用 jsdom + Testing Library 寫的元件測試 `*.test.tsx`）
- GitHub Actions：lint + typecheck + test + build，通過後自動部署到 GitHub Pages

## 開發

```bash
cd my-app
npm install
npm run dev
```

開啟 `http://localhost:3000/ChrisSu/`。

## 常用指令

| 指令 | 用途 |
|---|---|
| `npm run dev` | 本機開發 |
| `npm run build` | Production build（`react-router build`，產出在 `build/client/`） |
| `npm run preview` | 用 GitHub Pages 的規則在本機提供 build 產出（子路徑、結尾斜線轉址、`404.html`），預設 `http://localhost:4173/ChrisSu/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | 產生路由型別後做 TypeScript 編譯檢查 |
| `npm run test` | 單元測試與元件測試（vitest） |
| `npm run format` | Prettier 格式化 |

## 專案結構

```
site.config.ts             # 部署的子路徑（只定義在這裡）
react-router.config.ts     # 預先渲染的路徑清單、build 後處理
scripts/
  postbuild.ts             # 把 build 產出整理成 GitHub Pages 可用的樣子、檢查每頁都有產出、產生 sitemap
  preview.mjs              # 模擬 GitHub Pages 的本機伺服器
src/
  root.tsx                 # <html> 外殼、導覽列、錯誤畫面；head 的行內 script（主題、舊網址轉址）
  entry.client.tsx         # 瀏覽器端入口
  routes.ts                # 路由表
  routes/                  # 各路由模組：每頁的 title/description，以及專案頁、筆記頁讀內文的 loader
  vite-env.d.ts
  components/              # 跨頁面共用（NavigationBar / CopyButton / PageMeta / NotFound /
                           # MarkdownArticle / CodeBlock / TableOfContents）
  data/                    # 集中所有硬編碼資料（profile / projects / notes / photos / nav）
                           # *.test.ts 檢查索引、md 檔、站內連結與格式規範是否一致
  hooks/                   # 共用 hook（useTheme / useHydrated）
  lib/                     # 純邏輯與測試（extractHeadings / noteSearch / shiki /
                           # sitePaths / pageMeta / noteDescription / legacyHash / experience /
                           # codeBlocks / prehighlight / goToHeading）
  types/                   # 共用型別
  styles/globals.css       # CSS variables + reset + 全域樣式
  pages/
    IntroductionPage/      # Hero / About（含經歷時間軸）/ Skills / Projects / ProjectCard
    ProjectsPage/          # 全部專案 / 單一大類 / 專案頁（固定樣板）
                           # projects/<大類>/<slug>.md 是專案頁內文
    NotesPage/             # Sidebar + Note（內文由 routes/note.tsx 的 loader 在 build 時讀入）
                           # notes/work/ 是主軸總覽；指令速查放 notes/cheatsheet/（目前沒有文章）
    PhotoPage/             # PhotoLanding / AlbumDetail / MasonryGrid / Lightbox
```

## 內容更新

寫任何內容前先讀 [`docs/content-guide.md`](../docs/content-guide.md)：首頁是簡歷式的一句話加一個數字，專案頁一頁講一個專案並照固定樣板，筆記一篇講一個題目；公開內容的規則（不寫客戶名稱、內部代號等）也在裡面。

- 定位、經歷、Skills、不屬於大類的作品卡片：`src/data/profile.ts`
- 專案：在 `src/data/projects.ts` 加一筆索引，並新增 `src/pages/ProjectsPage/projects/<大類>/<slug>.md`（兩邊不一致或不照樣板時 `npm test` 會失敗）
- 筆記分類與檔案：`src/data/notes.ts` + `src/pages/NotesPage/notes/`（兩邊不一致時 `npm test` 會失敗）
- 相簿：`src/data/photos.ts`（每張照片 import 三次：原圖、路徑後面加 `?w=640&format=webp` 的縮圖、加 `?w=640;1280&format=webp&withoutEnlargement&as=srcset` 的格狀頁用清單；後兩者由 `vite-imagetools` 在 build 時產生），並把相簿 id 加進 `src/data/albumIds.ts`（兩邊不一致時 `npm test` 會失敗）
- 導覽列：`src/data/nav.ts`

## 部署

push 到 `master` 後，`.github/workflows/ci.yml` 會先跑 lint、typecheck、test、build，全部通過才把同一份 `build/client/` 交給 GitHub 官方的 Pages 部署（`actions/deploy-pages`）。PR 只跑檢查、不部署。

- 每一頁在 build 時產生自己的 HTML（含內文、title、description、og 標籤）。有頁面漏掉時 build 會失敗。
- 不存在的網址由 `404.html` 接手，顯示「找不到這個頁面」。
- 舊版的 `#/…` 連結會由 head 的行內 script 轉到新網址。
- 正式站的網域來自環境變數 `VITE_SITE_ORIGIN`，CI 會由 repo 擁有者算出來；本機沒設定時不輸出 canonical、`og:url` 與 `sitemap.xml`（見 `.env.example`）。
- 子路徑 `/ChrisSu/` 只定義在 `site.config.ts`。

> 需先確認 GitHub repo Settings → Pages 的 Source 為 `GitHub Actions`。workflow 不需要 repo 的寫入權限。
