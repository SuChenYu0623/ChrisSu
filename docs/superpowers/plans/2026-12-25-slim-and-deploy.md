# 瘦身與部署整理 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 移除沒在用的依賴與檔案、縮小 production build、讓部署只在檢查通過後發生，四個頁面的畫面與行為不變。

**Architecture:** 刪除類的改動各自獨立，靠 `tsc`、`eslint`、`vite build` 與 grep 把關。shiki 換成 `shiki/core` 加動態 import 的語言與主題；四個頁面用 `React.lazy` 拆開。CI 與 Deploy 合併成一個 workflow 的兩個 job。

**Tech Stack:** Vite 8、React 19、TypeScript 6、shiki 4、react-router-dom 6、GitHub Actions。不新增依賴。

**Spec:** `docs/superpowers/specs/2026-12-25-slim-and-deploy.md`

**Working directory:** 指令一律在 `/Users/admin/Desktop/myProject/ChrisSu/my-app` 執行；`git` 路徑以 repo 根目錄為準。分支 `chore/slim-and-deploy`。

## Global Constraints

- 不新增任何依賴；不加 `overrides`。
- 畫面與行為不變：這一輪沒有任何使用者看得到的差異。
- 不做：相片縮圖、自訂網域、Actions SHA 固定、`og:image` 絕對網址。
- 不留死碼：移除的東西整個刪掉，不留註解。
- 遠端分支不動；只刪本機已合併的分支。
- commit message 用繁體中文，結尾加 `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`；一個邏輯改動一個 commit。
- 每個 task 結束前 `npm run lint && npm run typecheck && npm run test && npm run build` 都要通過。

## Review Focus

這一輪幾乎沒有新邏輯，沒有適合用單元測試釘住的輸入類別；風險都在「建置後少了東西」，由各 task 的 build 與瀏覽器步驟檢查：

1. 筆記 code block 的語言不在載入清單內（例如 `sql`）：應退回純文字顯示，不丟錯。→ Task 3 瀏覽器步驟
2. 深色模式下 code block 上色：shiki 輸出的 CSS 變數名稱要和 `tokens.css` 的規則一致。→ Task 3
3. 直接用網址進入深層路由（`#/notes/cheatsheet/python-commands`、`#/photos/orange-cat-daily-1?photo=2`）：延遲載入後仍要正確顯示。→ Task 4
4. 延遲載入的 chunk 路徑要帶 `/ChrisSu/` 前綴，否則部署後 404。→ Task 4 用 `vite preview` 驗證
5. PR 上 `deploy` job 必須被略過而不是失敗。→ Task 5

---

### Task 1: 移除沒在用的依賴、元件、圖檔與殘留

**Files:**
- Modify: `my-app/package.json`、`my-app/package-lock.json`
- Modify: `my-app/index.html`
- Modify: `my-app/public/manifest.json`
- Modify: `my-app/src/data/profile.ts`、`my-app/src/types/index.ts`、`my-app/src/pages/IntroductionPage/About.tsx`
- Delete: `my-app/src/components/DefaultImage.tsx`、`DefaultImage.module.css`
- Delete: `my-app/src/images/` 下除 `BG.jpg` 外的 14 個檔案
- Delete: `my-app/public/logo192.png`、`logo512.png`、`favicon.ico`

- [ ] **Step 1: 移除依賴與 script**

  Run: `npm uninstall react-syntax-highlighter @types/react-syntax-highlighter gh-pages`
  Run: `npm pkg delete scripts.deploy`

- [ ] **Step 2: 刪除檔案**

  ```bash
  git rm my-app/src/components/DefaultImage.tsx my-app/src/components/DefaultImage.module.css
  git rm my-app/public/logo192.png my-app/public/logo512.png my-app/public/favicon.ico
  cd my-app/src/images && git rm $(ls | grep -v '^BG.jpg$')
  ```

- [ ] **Step 3: `index.html` 移除 Gamja Flower 的 `<link>`**

- [ ] **Step 4: `manifest.json`**

  `short_name` 改 `Chris Su`、`name` 改 `Chris Su's Personal Webpage`；`icons` 只留一筆 `{ "src": "home_icon.jpg", "type": "image/jpeg", "sizes": "512x512" }`。其餘欄位不動。

- [ ] **Step 5: 移除 `programLanguages`**

  從 `Profile` 型別與 `profile` 資料刪掉這個欄位；`About.tsx` 的 Languages 改成取 `profile.skillGroups` 中 `label === 'Languages'` 那組的 `items.join(', ')`。

- [ ] **Step 6: 檢查**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過。
  Run: `grep -rn "react-syntax-highlighter\|gh-pages\|DefaultImage\|Gamja\|logo192\|logo512\|favicon.ico\|programLanguages" src index.html public package.json`
  Expected: 無輸出。
  Run: `grep -rn "images/" src | grep -v BG.jpg`
  Expected: 無輸出。

- [ ] **Step 7: Commit**（拆三個）

  1. `chore: 移除未使用的依賴與手動部署 script`（`package.json`、`package-lock.json`）
  2. `chore: 刪除未使用的元件、圖檔與 CRA 殘留`（刪除的檔案、`index.html`、`manifest.json`）
  3. `refactor(intro): Languages 改讀 skillGroups，移除重複的 programLanguages`

---

### Task 2: 升級 react-router-dom

**Files:**
- Modify: `my-app/package.json`、`my-app/package-lock.json`

- [ ] **Step 1: 升級**

  Run: `npm install react-router-dom@^6.30.6`

- [ ] **Step 2: 檢查**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過。
  Run: `npm audit --omit=dev`
  Expected: 沒有 high 等級項目。若還有，記下套件與來源，寫進 `todo.md` 並在最後回報，不加 `overrides`。

- [ ] **Step 3: Commit**

  `chore(deps): react-router-dom 升到 6.30`

---

### Task 3: shiki 只載入用到的語言與主題

**Files:**
- Modify: `my-app/src/lib/shiki.ts`
- Modify（視型別需要）: `my-app/src/pages/NotesPage/CodeBlock.tsx`

**Interfaces:**
- Produces（對 `CodeBlock` 的用法不變）:
  ```ts
  export const NOTES_THEMES: { readonly light: 'github-light'; readonly dark: 'github-dark' };
  export function getHighlighter(): Promise<HighlighterCore>; // 具備 getLoadedLanguages()、codeToHtml()
  ```

- [ ] **Step 1: 先讀套件實際的匯出**

  讀 `node_modules/shiki/package.json` 的 `exports`，確認 `shiki/core`、`shiki/engine/javascript` 的路徑，以及語言與主題的個別入口（`@shikijs/langs/<name>`、`@shikijs/themes/<name>`，或 `shiki/langs/<name>.mjs`）。以實際存在的路徑為準。

- [ ] **Step 2: 改寫 `shiki.ts`**

  用 `createHighlighterCore({ themes, langs, engine: createJavaScriptRegexEngine() })`。`themes` 與 `langs` 的每一項都是動態 `import()`，語言維持現有 11 種：python、javascript、typescript、tsx、jsx、bash、shell、json、css、html、markdown。保留 singleton promise。移除不再需要的 `NOTES_LANGS` 匯出（若無其他引用）。

- [ ] **Step 3: 檢查**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過。
  Run: `ls dist/assets | wc -l && du -sh dist && ls dist/assets | grep -ci "wasm\|emacs\|wolfram"`
  Expected: 檔案數從 343 降到 50 以下；最後一個數字為 0。

- [ ] **Step 4: 瀏覽器驗證**（`BROWSER=none npm run dev`）

  | 操作 | 預期 |
  |---|---|
  | 開 `#/notes/cheatsheet/python-commands`，淺色 | code block 有語法上色、顯示 `python` 標籤 |
  | 切深色 | 上色切換成深色配色 |
  | 開 `#/notes/cheatsheet/javascript-commands` | 無語言區塊以純文字區塊顯示 |
  | console | 沒有錯誤 |

  另外確認不在清單內的語言不會丟錯（Review Focus 1）：把 `python-commands.md` 的圍欄語言暫時改成 `sql`，畫面應退回純文字區塊、console 無錯誤；確認後用 `git checkout` 還原該檔。

- [ ] **Step 5: Commit**

  `perf(notes): shiki 改用 core 版本，只載入用到的語言與主題`

---

### Task 4: 頁面延遲載入

**Files:**
- Modify: `my-app/src/App.tsx`

- [ ] **Step 1: 改寫 `App.tsx`**

  四個頁面改成 `const NotesPage = lazy(() => import('./pages/NotesPage'))` 的形式（四個頁面都是 default export）；`<Routes>` 外包 `<Suspense fallback={null}>`。`NavigationBar` 維持一般 import。

- [ ] **Step 2: 檢查**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過，build 輸出沒有「Some chunks are larger than 500 kB」。
  若仍有該警告：記下是哪個 chunk 與大小，回報，不為了消警告調 `chunkSizeWarningLimit`。
  記下 `dist` 大小、檔案數、`index-*.js` 的大小與 gzip 大小。

- [ ] **Step 3: 用 production build 驗證**（`npm run preview`，網址 `http://localhost:4173/ChrisSu/`）

  | 操作 | 預期 |
  |---|---|
  | 依序點 About / Notes / Tools / Photos | 都能進入，沒有空白頁 |
  | 直接開 `#/notes/cheatsheet/python-commands` | 正確顯示且 code block 有上色 |
  | 直接開 `#/photos/orange-cat-daily-1?photo=2` | Lightbox 開在第 3 張 |
  | 直接開 `#/tools/cookie-diff`，貼 `a=1; b=2` 與 `a=1; b=3` 按檢查 | 顯示 b 修改 |
  | network 與 console | 沒有 404、沒有錯誤 |

- [ ] **Step 4: Commit**

  `perf: 四個頁面改為路由層級延遲載入`

---

### Task 5: 合併 CI 與 Deploy

**Files:**
- Modify: `.github/workflows/ci.yml`
- Delete: `.github/workflows/deploy.yml`

- [ ] **Step 1: 改寫 `ci.yml`**

  ```yaml
  name: CI

  on:
    push:
      branches: [master]
    pull_request:
      branches: [master]

  jobs:
    check:
      runs-on: ubuntu-latest
      defaults:
        run:
          working-directory: my-app
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-node@v4
          with:
            node-version: '24'
            cache: 'npm'
            cache-dependency-path: my-app/package-lock.json
        - run: npm ci
        - run: npm run lint
        - run: npm run typecheck
        - run: npm run test
        - run: npm run build

    deploy:
      needs: check
      if: github.event_name == 'push' && github.ref == 'refs/heads/master'
      runs-on: ubuntu-latest
      permissions:
        contents: write
      defaults:
        run:
          working-directory: my-app
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-node@v4
          with:
            node-version: '24'
            cache: 'npm'
            cache-dependency-path: my-app/package-lock.json
        - run: npm ci
        - run: npm run build
        - uses: peaceiris/actions-gh-pages@v4
          with:
            github_token: ${{ secrets.GITHUB_TOKEN }}
            publish_dir: my-app/dist
            publish_branch: gh-pages
  ```

- [ ] **Step 2: 刪除 `deploy.yml`**

  Run: `git rm .github/workflows/deploy.yml`

- [ ] **Step 3: Commit**

  `ci: 部署併入 CI，檢查通過才部署，Node 升到 24`

---

### Task 6: 文件、本機分支清理與整體驗收

**Files:**
- Modify: `my-app/README.md`
- Modify: `todo.md`

- [ ] **Step 1: README**

  - 「部署」一節改寫：push 到 `master` 後由 `.github/workflows/ci.yml` 先跑檢查，通過才部署到 `gh-pages` 分支；移除 `npm run deploy` 的手動部署段落與常用指令表中的那一列。保留 Pages Source 與 workflow 權限的提醒。
  - 技術棧的 GitHub Actions 描述改成「檢查通過後自動部署」。
  - 專案結構：`components/` 拿掉 DefaultImage；`PhotoPage/` 的描述改成實際的元件（PhotoLanding / AlbumDetail / MasonryGrid / Lightbox）。

- [ ] **Step 2: `todo.md`**

  刪掉這一輪完成的項目；保留沒做的（相片縮圖、自訂網域、SHA 固定、`og:image`）；補上過程中新發現的問題。

- [ ] **Step 3: 刪除本機已合併的分支**

  Run: `git branch -d feature/site-redesign feature/bugfix-and-tools-redesign`
  Expected: 兩個都成功刪除。`-d` 拒絕時（代表有未合併的 commit）不要改用 `-D`，回報即可。

- [ ] **Step 4: 整體驗收**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  把 spec「驗收」一節的瀏覽器項目在淺色與深色各走一次。

- [ ] **Step 5: Commit**

  1. `docs: README 更新部署流程與專案結構`
  2. `docs: 新增 todo.md 並移除已完成的瘦身與部署項目`
