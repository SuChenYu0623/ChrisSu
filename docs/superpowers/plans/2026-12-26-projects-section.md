# Projects 專區與專案頁樣板 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 新增 Projects 專區（大類 → 專案清單 → 固定樣板的專案頁），並上線第一批三頁。

**Architecture:** 專案的中繼資料集中在 `src/data/projects.ts`，內文是 `src/pages/ProjectsPage/projects/<大類>/<slug>.md`，兩者的一致性與樣板結構由 vitest 檢查。筆記頁現有的 markdown 渲染抽成共用元件，專案頁與筆記頁共用。首頁的三張大類卡片改由同一份索引產生。

**Tech Stack:** Vite 8、React 19、TypeScript 6 strict、CSS Modules、react-router-dom 6（HashRouter）、react-markdown、vitest（node 環境，無 jsdom、無 `@types/node`）。

**Spec:** `docs/superpowers/specs/2026-12-26-projects-section.md`。內容規範另見 `docs/content-guide.md`。

## Global Constraints

- 不新增、不移除依賴套件。
- 測試讀 markdown 一律用 `import.meta.glob<string>(..., { query: '?raw', import: 'default', eager: true })`，不用 `node:fs`。
- 站內連結在元件裡用 `Link`，在 markdown 裡寫 `[文字](#/projects/<大類>/<slug>)` 或 `[文字](#/notes/<分類>/<slug>)`。
- 大類 key 與順序固定：`ai-applications`、`data-engineering`、`data-acquisition`；標籤依序為「AI 應用」「數據工程」「資料擷取」。
- 專案頁四個 `##` 名稱與順序固定：專案簡介、流程設計、使用技術、技術難點。
- 字數上限：專案 `title` 20、`summary` 60、`tags` 4；大類 `tags` 3。
- 公司專案固定文字：「公司專案，不提供程式碼。」；找不到專案：「找不到這個專案。」。
- 公開規則照 spec「公開內容的規則（改寫）」一節。**工作 repo 的位置與名稱、客戶名、內部代號不得出現在任何檔案、commit message 或 PR 內文。** 公司專案的素材由執行者在對話中向使用者取得來源位置，派 subagent 讀取，整理結果只留在對話裡。
- 文件、註解、commit message 用繁體中文（台灣用語），技術術語保持原文；commit 結尾加 `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`。
- 每個 task 結束時 `npm run lint`、`npm run typecheck`、`npm run test` 都要通過（在 `my-app/` 下執行）。
- 在分支 `feature/projects-section` 上作業，不直接改 `master`。

## Review Focus

1. 公司專案頁的內文出現客戶名、內部代號、主機、表名，或可照做的防護繞過步驟。測試擋不到，審查者逐頁對照 spec 的「不寫」清單。
2. 舊的 NBA 筆記網址與站內指向它的連結：網址應顯示找不到，站內不應再有連結指向它。Task 2 的「站內連結都指向存在的頁面」測試負責後者。
3. 網址帶不存在的大類或 slug：大類導回 `#/projects`，專案顯示「找不到這個專案。」。Task 2 的 `findProject` 測試負責判斷邏輯，Task 7 在瀏覽器驗證畫面。
4. 390px 寬時，流程設計的 `text` code block 與三欄表格不得造成整頁橫向捲動。Task 7 在瀏覽器驗證。
5. 公司專案頁誤帶 GitHub 連結。Task 2 的測試檢查索引與內文。

---

### Task 1: 抽出共用的 markdown 渲染元件

純重構，筆記頁的畫面與行為不變。

**Files:**
- Create: `my-app/src/components/MarkdownArticle.tsx`、`my-app/src/components/MarkdownArticle.module.css`
- Move: `my-app/src/pages/NotesPage/CodeBlock.tsx`、`CodeBlock.module.css` → `my-app/src/components/`
- Modify: `my-app/src/pages/NotesPage/Note.tsx`、`my-app/src/pages/NotesPage/NotesPage.module.css`

**Interfaces:**
- Produces: `MarkdownArticle({ text, headings }: { text: string; headings: Heading[] }): JSX.Element`。渲染 `<article>`，內含 `react-markdown`（remark-gfm、h1/h2/h3、外部連結開新分頁、`CodeBlock`、行內 code），標題 id 以 `headings` 的行號對應。`Heading` 來自 `src/lib/extractHeadings.ts`。

- [ ] **Step 1: 建立 `MarkdownArticle`**，把 `Note.tsx` 裡 `<Markdown>` 的設定與 `NotesPage.module.css` 中 `.article`、`.h1`、`.h2`、`.h3`、`.inlineCode` 相關規則搬過去。`children` 的位置留給呼叫端放麵包屑等內容：簽名加上 `header?: ReactNode`，渲染在 `<article>` 內、markdown 之前。
- [ ] **Step 2: `Note.tsx` 改用 `MarkdownArticle`**，保留資料載入、`extractHeadings`、`TableOfContents` 與版面。
- [ ] **Step 3: 驗證**

Run: `npm run lint && npm run typecheck && npm run test`
Expected: 全過，46 tests passed。

Run: `npm run build`
Expected: exit 0。

- [ ] **Step 4: Commit** `refactor: 抽出共用的 MarkdownArticle 元件`

---

### Task 2: 專案索引、樣板測試與第一頁（NBA Fantasy 資料倉儲）

**Files:**
- Modify: `my-app/src/types/index.ts`
- Create: `my-app/src/data/projects.ts`、`my-app/src/data/projects.test.ts`
- Create: `my-app/src/pages/ProjectsPage/projects/data-engineering/nba-fantasy-warehouse.md`
- Delete: `my-app/src/pages/NotesPage/notes/work/nba-fantasy-warehouse.md`
- Modify: `my-app/src/data/notes.ts`、`my-app/src/data/notes.test.ts`、其他連到舊 NBA 筆記的 markdown

**Interfaces:**
- Produces（`types/index.ts`）：

```ts
export type ProjectSource = 'company' | 'personal';
export type ProjectEntry = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  source: ProjectSource;
  period: string;
  githubUrl?: string;
};
export type ProjectCategory = {
  key: string;
  label: string;
  description: string;
  tags: string[];
  overviewNotePath?: string;
  projects: ProjectEntry[];
};
```

- Produces（`data/projects.ts`）：
  - `projectCategories: ProjectCategory[]`
  - `findCategory(key: string | undefined): ProjectCategory | undefined`
  - `findProject(key: string | undefined, slug: string | undefined): { category: ProjectCategory; project: ProjectEntry } | undefined`
  - `projectPath(key: string, slug?: string): string`，回傳 `/projects/<key>` 或 `/projects/<key>/<slug>`

- [ ] **Step 1: 寫 `projects.test.ts`**

```ts
import { describe, expect, test } from 'vitest';
import { findCategory, findProject, projectCategories, projectPath } from './projects';
import { noteCategories } from './notes';

const prefix = '../pages/ProjectsPage/projects/';
const files = import.meta.glob<string>('../pages/ProjectsPage/projects/**/*.md', {
  query: '?raw', import: 'default', eager: true,
});
const noteFiles = import.meta.glob<string>('../pages/NotesPage/notes/**/*.md', {
  query: '?raw', import: 'default', eager: true,
});
const onDisk = Object.keys(files).map((p) => p.slice(prefix.length));
const all = projectCategories.flatMap((c) => c.projects.map((p) => ({ c, p })));
const listed = all.map(({ c, p }) => `${c.key}/${p.slug}.md`);
const section = (md: string, name: string) => {
  const lines = md.split('\n');
  const start = lines.indexOf(`## ${name}`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('## '));
  return end === -1 ? rest : rest.slice(0, end);
};

describe('專案索引', () => {
  test('大類的 key、標籤與順序固定', () => {
    expect(projectCategories.map((c) => [c.key, c.label])).toEqual([
      ['ai-applications', 'AI 應用'],
      ['data-engineering', '數據工程'],
      ['data-acquisition', '資料擷取'],
    ]);
  });
  test('索引與 md 檔一一對應', () => {
    expect(listed.filter((p) => !onDisk.includes(p))).toEqual([]);
    expect(onDisk.filter((p) => !listed.includes(p))).toEqual([]);
  });
  test('字數上限', () => {
    expect(all.filter(({ p }) => [...p.title].length > 20 || [...p.summary].length > 60 || p.tags.length > 4)).toEqual([]);
    expect(projectCategories.filter((c) => c.tags.length > 3 || [...c.description].length > 60)).toEqual([]);
  });
  test('公司專案沒有 GitHub 連結，個人專案的連結在自己的帳號下', () => {
    expect(all.filter(({ p }) => p.source === 'company' && p.githubUrl)).toEqual([]);
    expect(all.filter(({ p }) => p.source === 'personal' && !p.githubUrl?.startsWith('https://github.com/SuChenYu0623/'))).toEqual([]);
    expect(all.filter(({ c, p }) => p.source === 'company' && files[`${prefix}${c.key}/${p.slug}.md`].includes('github.com/'))).toEqual([]);
  });
  test('overviewNotePath 指向存在的筆記', () => {
    const notePaths = noteCategories.flatMap((c) => c.notes.map((n) => `/notes/${c.key}/${n.slug}`));
    expect(projectCategories.filter((c) => c.overviewNotePath && !notePaths.includes(c.overviewNotePath))).toEqual([]);
  });
  test('findCategory、findProject、projectPath', () => {
    expect(findCategory('data-engineering')?.label).toBe('數據工程');
    expect(findCategory('nope')).toBeUndefined();
    expect(findCategory(undefined)).toBeUndefined();
    expect(findProject('data-engineering', 'nba-fantasy-warehouse')?.project.title).toBe('NBA Fantasy 資料倉儲');
    expect(findProject('data-engineering', 'nope')).toBeUndefined();
    expect(findProject('ai-applications', 'nba-fantasy-warehouse')).toBeUndefined();
    expect(projectPath('data-engineering')).toBe('/projects/data-engineering');
    expect(projectPath('data-engineering', 'x')).toBe('/projects/data-engineering/x');
  });
});

describe.each(listed)('%s 照專案頁樣板', (path) => {
  // 索引有、檔案還沒寫時給空字串，讓下面的斷言失敗而不是整個檔案載入錯誤
  const md = files[prefix + path] ?? '';
  const lines = md.split('\n');
  test('標題、結論與四個段落', () => {
    expect(lines[0].startsWith('# ')).toBe(true);
    expect(lines.slice(1, 4).some((l) => l.startsWith('> '))).toBe(true);
    expect(lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim()))
      .toEqual(['專案簡介', '流程設計', '使用技術', '技術難點']);
  });
  test('流程設計以 text code block 開頭', () => {
    expect(section(md, '流程設計').find((l) => l.trim() !== '')).toBe('```text');
  });
  test('使用技術有三欄表格', () => {
    expect(section(md, '使用技術')).toContain('| 技術 | 用在哪裡 | 為什麼選它 |');
  });
  test('技術難點有 1 到 5 個小節，且小節只出現在這一段', () => {
    const n = section(md, '技術難點').filter((l) => l.startsWith('### ')).length;
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(5);
    expect(lines.filter((l) => l.startsWith('### ')).length).toBe(n);
  });
  test('不是佔位內容', () => {
    expect(md.includes('待補')).toBe(false);
    expect([...md.replace(/\s/g, '')].length).toBeGreaterThanOrEqual(600);
  });
});

describe('站內連結都指向存在的頁面', () => {
  const targets = new Set([
    ...noteCategories.flatMap((c) => c.notes.map((n) => `#/notes/${c.key}/${n.slug}`)),
    ...all.map(({ c, p }) => `#${projectPath(c.key, p.slug)}`),
    ...projectCategories.map((c) => `#${projectPath(c.key)}`),
  ]);
  test.each(Object.entries({ ...files, ...noteFiles }))('%s', (_path, md) => {
    const links = [...md.matchAll(/\]\((#\/[^)]+)\)/g)].map((m) => m[1]);
    expect(links.filter((l) => !targets.has(l))).toEqual([]);
  });
});
```

- [ ] **Step 2: 執行，確認失敗**

Run: `npm run test -- src/data/projects.test.ts`
Expected: FAIL，找不到 `./projects`。

- [ ] **Step 3: 加型別，建立 `projects.ts`**。三個大類都建立；`description` 與 `tags` 沿用 `profile.ts` 現有三張大類卡片的文字；`overviewNotePath` 依序為 `/notes/work/ai-applications`、`/notes/work/data-engineering`、`/notes/work/data-acquisition`。這一步只有數據工程有專案：

```ts
{
  slug: 'nba-fantasy-warehouse',
  title: 'NBA Fantasy 資料倉儲',
  summary: /* 一句話，60 字內，含 raw、staging、mart 三層與 dbt */,
  tags: ['dbt', 'PostgreSQL', 'Python', 'Docker'],
  source: 'personal',
  period: '2026',
  githubUrl: 'https://github.com/SuChenYu0623/nba-fantasy-analysis',
}
```

- [ ] **Step 4: 寫 `nba-fantasy-warehouse.md`**。來源是現有筆記 `notes/work/nba-fantasy-warehouse.md` 與公開 repo `nba-fantasy-analysis`、`nba-fantasy-api`、`nba-fantasy-web` 的 README。照 spec 的樣板改寫，三個 repo 寫成同一頁；個人專案可以寫到程式碼層級。只寫 repo 查得到的事實，不寫無法查證的完成度敘述。
- [ ] **Step 5: 移除舊 NBA 筆記**：刪 md、從 `notes.ts` 拿掉、`notes.test.ts` 的 `slugs` 改為三篇（測試名稱同步改為「三篇依序」）；其他 markdown 裡指向 `#/notes/work/nba-fantasy-warehouse` 的連結改為 `#/projects/data-engineering/nba-fantasy-warehouse`。
- [ ] **Step 6: 驗證**

Run: `npm run test -- src/data/projects.test.ts src/data/notes.test.ts`
Expected: PASS。

Run: `npm run test`
Expected: 只有 `profile.test.ts` 的「五張新卡片依序」「站內連結都指向存在的文章」失敗（首頁卡片還指向已刪的筆記）。

- [ ] **Step 7: 讓首頁暫時一致**：`profile.ts` 的 NBA 卡片移除，`profile.test.ts` 對應改為四張與四個 `notePath`。（首頁區塊的正式改寫在 Task 5。）

Run: `npm run lint && npm run typecheck && npm run test`
Expected: 全過。

- [ ] **Step 8: Commit** `content: 新增專案索引與樣板測試，NBA Fantasy 資料倉儲改為專案頁`

---

### Task 3: 專案頁（AI 應用）金融業輿情告警與合規素材生成

**Files:**
- Create: `my-app/src/pages/ProjectsPage/projects/ai-applications/sentiment-alert-and-content.md`
- Modify: `my-app/src/data/projects.ts`

**Interfaces:**
- Consumes: Task 2 的 `ProjectEntry` 與樣板測試。

- [ ] **Step 1: 取得素材**。在對話中向使用者確認這個專案的來源位置，派一個唯讀 subagent 讀設計文件、ADR、歷史紀錄與 worklog，回報：流程（元件層級）、技術選型與理由、三到五個難點（問題、判斷、決定、結果數字）、使用者本人負責的範圍。subagent 不得回報密鑰、主機、連線資訊。素材不寫入任何檔案。
- [ ] **Step 2: 加索引**：`slug: 'sentiment-alert-and-content'`、`title: '金融業輿情告警與合規素材生成'`、`source: 'company'`、無 `githubUrl`；`summary`、`tags`、`period` 依素材填。
- [ ] **Step 3: 執行，確認失敗**

Run: `npm run test -- src/data/projects.test.ts`
Expected: FAIL，「索引與 md 檔一一對應」。

- [ ] **Step 4: 寫內文**。只寫使用者負責的部分：告警管線、品檢、收錄即時性的量測設計；素材生成 API 的初版是別人寫的，簡介裡寫明分工。量測只寫方法與工程數字，不寫門檻與是否達標。客戶稱「金融業客戶」。
- [ ] **Step 5: 自我檢查**，逐條對照 spec 的「公司專案不寫」清單與 `docs/content-guide.md` 的發布前檢查，有疑慮的句子刪掉。
- [ ] **Step 6: 驗證**

Run: `npm run lint && npm run typecheck && npm run test`
Expected: 全過。

- [ ] **Step 7: Commit** `content: 新增專案頁「金融業輿情告警與合規素材生成」`

---

### Task 4: 專案頁（資料擷取）短影音平台收錄系統

**Files:**
- Create: `my-app/src/pages/ProjectsPage/projects/data-acquisition/short-video-platform.md`
- Modify: `my-app/src/data/projects.ts`、`my-app/src/data/projects.test.ts`

- [ ] **Step 1: 取得素材**，做法同 Task 3 Step 1。另外請 subagent 標出哪些細節屬於「可照做的步驟」，寫稿時排除。
- [ ] **Step 2: 加索引**：`slug: 'short-video-platform'`、`title: '短影音平台收錄系統'`、`source: 'company'`。
- [ ] **Step 3: 加測試「每個大類至少一個專案」**到 `專案索引`：

```ts
test('每個大類至少一個專案', () => {
  expect(projectCategories.filter((c) => c.projects.length === 0)).toEqual([]);
});
```

Run: `npm run test -- src/data/projects.test.ts`
Expected: FAIL，「索引與 md 檔一一對應」。

- [ ] **Step 4: 寫內文**。內文可寫平台實際名稱。流程寫到元件層級（任務佇列、worker、簽章服務、瀏覽器池、下游儲存的種類）。簽章只寫「做了什麼、維持了幾個版本、改版後怎麼發現與恢復」，不寫取出方式、參數名稱、演算法與程式碼。驗證碼、指紋、帳號池、瀏覽器池同樣只寫項目與結果。
- [ ] **Step 5: 自我檢查**，同 Task 3 Step 5。
- [ ] **Step 6: 驗證**

Run: `npm run lint && npm run typecheck && npm run test`
Expected: 全過。

- [ ] **Step 7: Commit** `content: 新增專案頁「短影音平台收錄系統」`

---

### Task 5: ProjectsPage 路由、導覽列與首頁區塊

**Files:**
- Create: `my-app/src/pages/ProjectsPage/index.tsx`、`ProjectsLanding.tsx`、`ProjectCategoryPage.tsx`、`ProjectPage.tsx`、`ProjectsPage.module.css`
- Modify: `my-app/src/App.tsx`、`my-app/src/data/nav.ts`
- Modify: `my-app/src/data/profile.ts`、`my-app/src/data/profile.test.ts`、`my-app/src/types/index.ts`
- Modify: `my-app/src/pages/IntroductionPage/Projects.tsx`、`ProjectCard.tsx`、`IntroductionPage.module.css`

**Interfaces:**
- Consumes: Task 1 的 `MarkdownArticle`；Task 2 的 `projectCategories`、`findCategory`、`findProject`、`projectPath`。
- Produces: `ProjectsPage` default export，路由 `/projects/*`；`profile.ts` 匯出 `otherProjects: Project[]`（只有「這個網站」）與 `earlyProjects`，原本的 `projects` 匯出移除；`Project` 型別移除 `notePath`。

- [ ] **Step 1: 改 `profile.test.ts` 的 `Projects` 區塊**

```ts
test('首頁只剩「這個網站」與早期作品，大類卡片來自專案索引', () => {
  expect(otherProjects.map((p) => p.title)).toEqual(['這個網站']);
  expect([...otherProjects, ...earlyProjects].filter((p) => !p.githubUrl)).toEqual([]);
});
```

保留「早期作品五張照舊」與字數上限測試（改用 `otherProjects`）；移除與 `notePath` 有關的測試。

Run: `npm run test -- src/data/profile.test.ts`
Expected: FAIL，`otherProjects` 不存在。

- [ ] **Step 2: 改 `profile.ts` 與型別**，`ProjectCard` 移除 `notePath` 分支。
- [ ] **Step 3: 首頁 `Projects.tsx`**：三張大類卡片由 `projectCategories` 產生（標題連到 `projectPath(c.key)`，顯示 `tags`、`description` 與「N 個專案」），接著是 `otherProjects`，再來是「早期作品」。區塊標題同一列右側放 `Link`「全部專案 →」到 `/projects`。
- [ ] **Step 4: `ProjectsPage`**
  - `index.tsx`：`<Routes>`，`index` → `ProjectsLanding`、`:category` → `ProjectCategoryPage`、`:category/:slug` → `ProjectPage`。無側欄。
  - `ProjectsLanding`：h1「專案」，三個大類依序；每類顯示標籤（連到大類頁）、`description`，以及專案清單（每筆：`title`、來源與期間、`summary`、`tags`，整筆連到專案頁）。
  - `ProjectCategoryPage`：`findCategory` 找不到時 `<Navigate to="/projects" replace />`。麵包屑「專案 · <大類>」，h1、`description`、專案清單；有 `overviewNotePath` 時在清單下方放「總覽筆記 →」。
  - `ProjectPage`：`findProject` 找不到時顯示「找不到這個專案。」。以 `import(\`./projects/${category}/${slug}.md?raw\`)` 載入內文；`MarkdownArticle` 的 `header` 放麵包屑「專案 · <大類> · <專案名>」（前兩段是 `Link`）與一行中繼資料（「公司專案」或「個人專案」· `period` · `tags`）。文末的 GitHub 區塊：h2「GitHub」，`personal` 顯示連到 `githubUrl` 的外部連結，`company` 顯示「公司專案，不提供程式碼。」。右側放 `TableOfContents`，版面沿用筆記頁的雙欄。
- [ ] **Step 5: 路由與導覽**：`App.tsx` 加 `lazy` 的 `ProjectsPage` 與 `<Route path="/projects/*">`；`nav.ts` 順序改為 About、Projects、Notes、Tools、Photos。
- [ ] **Step 6: 驗證**

Run: `npm run lint && npm run typecheck && npm run test && npm run build`
Expected: 全過，build 無超過 500 kB 的 chunk 警告。

- [ ] **Step 7: Commit** `feat: 新增 Projects 專區，首頁大類卡片改連到專案清單`

---

### Task 6: 文件

**Files:**
- Modify: `docs/content-guide.md`、`my-app/README.md`、`todo.md`

- [ ] **Step 1: `docs/content-guide.md`**
  - 兩層分工改為三層（首頁、專案頁、筆記），並說明各自的單位：首頁一句話、專案頁一個專案、筆記一個題目。
  - 「公開內容的規則」整節換成 spec「公開內容的規則（改寫）」的內容（可以寫、不寫、稱呼、量測與驗收、平台名稱、事實來源與把關）。
  - 新增「專案頁」一節：樣板（照 spec）、規則、索引欄位與字數上限、檔案位置、GitHub 區塊由頁面產生、沒寫完的專案不列出。
  - 首頁「Projects 卡片」一節改為描述大類卡片（資料來自 `projects.ts`）與其他卡片。
  - 筆記「分類」表的 `work` 說明改為主軸總覽，並註明各大類專案頁寫完後移除。
  - 「發布前自我檢查」加上專案頁的項目：分工是否寫明、有沒有門檻數值或是否達標、流程是否停在元件層級。
- [ ] **Step 2: `my-app/README.md`**：目錄結構加 `ProjectsPage/` 與 `data/projects.ts`、`components/MarkdownArticle`；「新增內容」加一段新增專案頁的步驟（加索引、加 md、跑測試）。
- [ ] **Step 3: `todo.md`**：「內容」加入待寫的 16 個專案（照 spec「之後各批的清單」的表）；加一條「各大類專案頁寫完後移除對應的總覽筆記與 `overviewNotePath`」；移除「四篇案例是主軸層級的總覽…」那一條。
- [ ] **Step 4: 驗證**

Run: `grep -rn "只寫履歷上已經公開的層級" docs/content-guide.md`
Expected: 無輸出。

- [ ] **Step 5: Commit** `docs: 格式規範加入專案頁，公開規則改寫`

---

### Task 7: 整體驗收

- [ ] **Step 1: 全部檢查**

Run: `npm run lint && npm run typecheck && npm run test && npm run build`
Expected: 全過。

- [ ] **Step 2: 隱私檢查**

Run: `grep -rnE "09[0-9]{2}[- ]?[0-9]{3}[- ]?[0-9]{3}|(19|20)[0-9]{2}/[0-9]{2}/[0-9]{2}" my-app/src my-app/dist --include="*.md" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.html"`
Expected: 無輸出。

- [ ] **Step 3: 瀏覽器實測**（`npm run preview`）
  - 導覽列 Projects → `#/projects` 顯示三個大類與各自的專案。
  - 首頁三張大類卡片與「全部專案 →」都連到正確位置。
  - 三個專案頁：麵包屑可點、中繼資料列正確、四段內容、目錄可捲動；公司專案顯示「公司專案，不提供程式碼。」，NBA 顯示 GitHub 連結。
  - 大類頁的「總覽筆記 →」可到對應筆記。
  - `#/projects/nope` 導回 `#/projects`；`#/projects/data-engineering/nope` 顯示「找不到這個專案。」；`#/notes/work/nba-fantasy-warehouse` 顯示「找不到這篇筆記。」。
  - 筆記頁（任一篇）畫面與重構前一致，code block 與目錄正常。
  - 深色模式；390px 寬無整頁橫向捲動（流程 code block 與表格在自己的容器內捲動）。
  - 無 console error。
- [ ] **Step 4: 結束時停止自己啟動的 preview server。**
