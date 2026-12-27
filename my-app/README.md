# ChrisSu 個人網站

蘇禎佑（Chris Su）的個人網站，定位是 AI 應用 / 數據工程，部署於 [https://suchenyu0623.github.io/ChrisSu](https://suchenyu0623.github.io/ChrisSu)。

## 技術棧

- Vite 8 + React 19 + TypeScript 6（strict）
- CSS Modules + CSS variables（design tokens）
- React Router 6（HashRouter — 規避 GitHub Pages SPA 重整 404）
- ESLint 9（flat config）+ Prettier 3
- Vitest（`src/lib/` 的單元測試、`src/data/` 的資料一致性測試，以及用 jsdom + Testing Library 寫的元件測試 `*.test.tsx`）
- GitHub Actions：lint + typecheck + test + build，通過後自動部署到 `gh-pages` 分支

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
| `npm run build` | Production build（`tsc -b && vite build`，產出在 `dist/`） |
| `npm run preview` | 本機跑 production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript 編譯檢查 |
| `npm run test` | 單元測試與元件測試（vitest） |
| `npm run format` | Prettier 格式化 |

## 專案結構

```
src/
  main.tsx                 # Vite 入口
  App.tsx                  # HashRouter + routes（五個頁面延遲載入）
  vite-env.d.ts
  components/              # 跨頁面共用（NavigationBar / TextArea / CopyButton / ErrorBoundary /
                           # MarkdownArticle / CodeBlock / TableOfContents）
  data/                    # 集中所有硬編碼資料（profile / projects / notes / tools / photos / nav）
                           # *.test.ts 檢查索引、md 檔、站內連結與格式規範是否一致
  hooks/                   # 共用 hook（useTheme）
  lib/                     # 純邏輯與測試（cookieDiff / findDuplicates / extractHeadings / noteSearch / shiki）
  types/                   # 共用型別
  styles/globals.css       # CSS variables + reset + 全域樣式
  pages/
    IntroductionPage/      # Hero / About（含經歷時間軸）/ Skills / Projects / ProjectCard
    ProjectsPage/          # 全部專案 / 單一大類 / 專案頁（固定樣板）
                           # projects/<大類>/<slug>.md 是專案頁內文
    NotesPage/             # Sidebar + Note（用 useParams + Vite ?raw markdown import）
                           # notes/work/ 是主軸總覽，notes/cheatsheet/ 是指令速查
    ToolsPage/             # cookie-diff / duplication-check 兩個工具
    PhotoPage/             # PhotoLanding / AlbumDetail / MasonryGrid / Lightbox
```

## 內容更新

寫任何內容前先讀 [`docs/content-guide.md`](../docs/content-guide.md)：首頁是簡歷式的一句話加一個數字，專案頁一頁講一個專案並照固定樣板，筆記一篇講一個題目；公開內容的規則（不寫客戶名稱、內部代號等）也在裡面。

- 定位、經歷、Skills、不屬於大類的作品卡片：`src/data/profile.ts`
- 專案：在 `src/data/projects.ts` 加一筆索引，並新增 `src/pages/ProjectsPage/projects/<大類>/<slug>.md`（兩邊不一致或不照樣板時 `npm test` 會失敗）
- 筆記分類與檔案：`src/data/notes.ts` + `src/pages/NotesPage/notes/`（兩邊不一致時 `npm test` 會失敗）
- 工具清單：`src/data/tools.ts`
- 相簿：`src/data/photos.ts`
- 導覽列：`src/data/nav.ts`

## 部署

push 到 `master` 後，`.github/workflows/ci.yml` 會先跑 lint、typecheck、test、build，全部通過才把 `dist/` 部署到 `gh-pages` 分支。PR 只跑檢查、不部署。

> 需先確認 GitHub repo Settings → Pages 的 Source 為 `gh-pages` 分支、Actions → General → Workflow permissions 為 `Read and write`。
