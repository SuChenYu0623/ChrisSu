# 內容重新定位 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把網站內容換成支撐「AI 應用 / 數據工程（ETL + Data Mart）」定位的四篇案例、新的首頁資料與 About 時間軸，並移除 31 篇待補筆記。

**Architecture:** 不新增頁面與依賴。案例文章是 `NotesPage/notes/work/` 底下的 markdown，沿用現有渲染；首頁資料全在 `data/profile.ts`，由 `types/index.ts` 約束。測試是純 node 環境的 vitest，檢查資料檔與 md 檔的一致性。

**Tech Stack:** Vite 8、React 19、TypeScript 6 strict、react-router-dom 6（HashRouter）、CSS Modules、vitest。

**Spec:** `docs/superpowers/specs/2026-12-25-content-repositioning.md`

**格式規範:** `docs/content-guide.md`（已隨本計畫 commit）。寫任何首頁文字或文章前先讀；文章結構、文句規則、卡片字數上限都以它為準。

## Global Constraints

- 所有指令在 `my-app/` 下執行。
- 文章與資料的事實只能來自 spec；spec 沒寫的事蹟與數字不得出現。NBA Fantasy 那篇的來源是公開 repo `SuChenYu0623/nba-fantasy-analysis` 的 README 與其 `docs/superpowers/specs/2026-10-02-data-warehouse-design.md`。
- spec「公開內容的規則」六條適用於網站內容、commit message 與所有文件：不出現客戶名稱、內部產品代號、主機與拓撲、資料表與欄位實名、電話、地址、出生日期；資料擷取不寫可照做的步驟、不貼相關程式碼。
- 不新增或移除依賴套件（因此不加 jsdom，元件行為以瀏覽器實測驗證）。
- Tools 頁、Photos 頁不動。
- 樣式只用現有 `--app-*` token。
- 網站內容、code comment、commit message 用繁體中文（台灣用語），技術術語保持原文。
- 一個邏輯改動一個 commit；commit message 結尾加 `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`。
- 站內連結一律用 react-router 的 `Link`，不寫 `<a href="/notes/...">` 或 `<a href="#...">`。

## Review Focus

1. **文章內容超出 spec**：審查者逐句對照 spec 第 5 節的大綱，任何 spec 沒有的數字、專有名稱或事蹟都算缺陷。沒有測試能擋，只能人工比對。
2. **卡片內的巢狀連結**：標題連結與 GitHub 圖示不可互相包覆；鍵盤 Tab 應能分別聚焦兩者。
3. **窄螢幕**：About 時間軸與 Projects 卡片在手機寬度不得橫向溢出（前幾輪都沒能實測手機寬度，這次若仍無法縮窗要明說）。
4. **舊網址**：已刪筆記的網址應顯示「找不到這篇筆記」，已刪分類的網址應導回 `/notes`，不得白畫面。
5. **筆記頁只剩兩個分類**：landing 的統計數字與側欄不得出現空分類或錯誤的篇數。

---

### Task 1: 移除 31 篇待補筆記

**Files:**
- Create: `my-app/src/data/notes.test.ts`
- Modify: `my-app/src/data/notes.ts`
- Delete: `my-app/src/pages/NotesPage/notes/{crawling,backend,frontend,devops,workflow}/` 整個資料夾，以及 `notes/cheatsheet/` 中除 `python-commands.md`、`javascript-commands.md` 以外的檔案
- Modify: `todo.md`

**Interfaces:**
- Produces: `noteCategories` 只剩 `cheatsheet` 一類兩篇；`notes.test.ts` 的一致性檢查供 Task 2 沿用。

- [ ] **Step 1: 寫失敗的測試**

```ts
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { noteCategories } from './notes';

const notesDir = join(__dirname, '../pages/NotesPage/notes');
const listed = noteCategories.flatMap((c) => c.notes.map((n) => `${c.key}/${n.slug}.md`));
const onDisk = readdirSync(notesDir, { recursive: true })
  .map(String)
  .filter((p) => p.endsWith('.md'))
  .map((p) => p.split('\\').join('/'));

describe('筆記索引與檔案一致', () => {
  test('每個索引項目都有 md 檔', () => {
    expect(listed.filter((p) => !existsSync(join(notesDir, p)))).toEqual([]);
  });
  test('每個 md 檔都在索引裡', () => {
    expect(onDisk.filter((p) => !listed.includes(p))).toEqual([]);
  });
  test('沒有只寫「待補」的筆記', () => {
    expect(onDisk.filter((p) => readFileSync(join(notesDir, p), 'utf8').includes('待補'))).toEqual([]);
  });
  test('沒有空的分類', () => {
    expect(noteCategories.filter((c) => c.notes.length === 0)).toEqual([]);
  });
});
```

- [ ] **Step 2: 確認失敗**

Run: `npm test -- src/data/notes.test.ts`
Expected: 「沒有只寫『待補』的筆記」FAIL，列出 31 個路徑；其餘三項 PASS。

- [ ] **Step 3: 先把 31 篇的標題記下來，再刪除**

從 `data/notes.ts` 取出 31 篇的標題（依分類），然後刪除索引項目、md 檔與清空的分類。

- [ ] **Step 4: 更新 `todo.md`**

「內容」一節：移除「33 篇筆記有 31 篇只有待補」那一項，新增「待寫的筆記題目」子清單，依原分類列出 31 個標題（「逆向解密：常見加密類型與破解流程」改列為「逆向解密」）。「SEO 與架構」的「筆記清單要維護兩處，漏了就是空白頁」改寫為：兩處仍要各自維護，但漏掉會被 `notes.test.ts` 擋下。

- [ ] **Step 5: 確認通過**

Run: `npm test`
Expected: 全部 PASS（原有 28 個加這 4 個）。

- [ ] **Step 6: Commit**

```bash
git add -A my-app/src/data my-app/src/pages/NotesPage/notes todo.md
git commit -m "content: 移除 31 篇待補筆記，題目移到 todo.md"
```

---

### Task 2: 四篇案例文章

**Files:**
- Modify: `my-app/src/data/notes.ts`、`my-app/src/data/notes.test.ts`
- Create: `my-app/src/pages/NotesPage/notes/work/ai-applications.md`、`data-engineering.md`、`data-acquisition.md`、`nba-fantasy-warehouse.md`

**Interfaces:**
- Produces: 站內路徑 `/notes/work/ai-applications`、`/notes/work/data-engineering`、`/notes/work/data-acquisition`、`/notes/work/nba-fantasy-warehouse`，Task 4 的卡片會連過來。

- [ ] **Step 1: 寫失敗的測試**（加在 `notes.test.ts`）

```ts
describe('案例分類', () => {
  const work = noteCategories[0];
  test('排在第一個，四篇依序', () => {
    expect(work.key).toBe('work');
    expect(work.label).toBe('案例');
    expect(work.notes.map((n) => n.slug)).toEqual([
      'ai-applications',
      'data-engineering',
      'data-acquisition',
      'nba-fantasy-warehouse',
    ]);
  });
  test.each(['ai-applications', 'data-engineering', 'data-acquisition', 'nba-fantasy-warehouse'])(
    '%s 有四個固定段落',
    (slug) => {
      const md = readFileSync(join(notesDir, 'work', `${slug}.md`), 'utf8');
      const h2 = md.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim());
      expect(h2.slice(0, 4)).toEqual(['目的', '遇到的問題', '做法', '成果']);
      expect(h2.slice(4).filter((h) => !['取捨與限制', '相關'].includes(h))).toEqual([]);
      // 標題下要有一行引用格式的結論
      expect(md.split('\n').slice(1, 4).some((l) => l.startsWith('> '))).toBe(true);
    },
  );
});
```

- [ ] **Step 2: 確認失敗**

Run: `npm test -- src/data/notes.test.ts`
Expected: 「案例分類」五項全 FAIL（`work.key` 是 `cheatsheet`、檔案不存在）。

- [ ] **Step 3: 在 `notes.ts` 最前面加入空的 `work` 分類**

標題依序為「AI 應用」「數據工程」「資料擷取與高防護網站」「NBA Fantasy 資料倉儲」，但索引項目隨各篇文章在同一個 commit 加入（Step 4 到 7 各加一筆），讓每個 commit 的索引與檔案都一致。四篇寫完前，「案例分類」的測試維持 FAIL 屬預期。

- [ ] **Step 4: 寫 `ai-applications.md` 並 commit**

結構照 `docs/content-guide.md` 的「固定結構」：`# 題目`、一行引用格式的結論、引言、四個必填段落；`## 做法` 的小節以決策命名，不以專案命名，案例當例子寫進小節。事實照 spec 第 5 節該篇的大綱，不增不減。寫完逐項過一遍該文件的「發布前自我檢查」。篇幅約 1,000 到 2,000 字。

```bash
git add my-app/src/data my-app/src/pages/NotesPage/notes/work/ai-applications.md
git commit -m "content: 新增案例分類與「AI 應用」"
```

- [ ] **Step 5: 寫 `data-engineering.md` 並 commit**

`## 做法` 的小節依管線順序：來源取得、建模與分層、排程與回補、實體整合、查詢效能、資料品質、對外提供。「來源取得」與「對外提供」各只寫幾句；「來源取得」以 `[資料擷取與高防護網站](#/notes/work/data-acquisition)` 連到第三篇（markdown 內的站內連結要帶 `#`，因為是 HashRouter）。

```bash
git commit -m "content: 新增「數據工程」"
```

- [ ] **Step 6: 寫 `data-acquisition.md` 並 commit**

`## 做法` 的小節依時間：電商數據收錄（第一份工作）、Chrome Extension 的延續、依防護強度分層擷取、高防護平台、排程與併發、穩定性。篇幅比前兩篇短。高防護平台一節只列項目與結果。

```bash
git commit -m "content: 新增「資料擷取與高防護網站」"
```

- [ ] **Step 7: 寫 `nba-fantasy-warehouse.md` 並 commit**

先讀來源：

```bash
gh api repos/SuChenYu0623/nba-fantasy-analysis/readme -H "Accept: application/vnd.github.raw"
gh api repos/SuChenYu0623/nba-fantasy-analysis/contents/docs/superpowers/specs/2026-10-02-data-warehouse-design.md -H "Accept: application/vnd.github.raw"
```

寫分層（raw 只新增不覆蓋、staging、mart；Alembic 管 raw、dbt 管 staging 與 mart）、每次執行留紀錄、回填可中斷接續、每日排程與備份。可以放一張分層表與 repo 連結。不寫登入第三方網站抓名單的部分。設計文件讀不到時只用 README。

```bash
git commit -m "content: 新增「NBA Fantasy 資料倉儲」"
```

- [ ] **Step 8: 確認通過**

Run: `npm test`
Expected: 全部 PASS。

---

### Task 3: 個人資料、About 時間軸與 Skills

**Files:**
- Create: `my-app/src/data/profile.test.ts`
- Modify: `my-app/src/types/index.ts`、`my-app/src/data/profile.ts`、`my-app/src/pages/IntroductionPage/About.tsx`、`IntroductionPage.module.css`、`my-app/index.html`

**Interfaces:**
- Produces（`types/index.ts`）：

```ts
export type Experience = {
  period: string;
  org: string;
  role: string;
  summary?: string;
};

export type Profile = {
  cnName: string;
  enName: string;
  tagline: string;
  description: string;
  school: string;
  company: string;
  experienceLength: string;
  certification: string;
  experience: Experience[];
  skillGroups: SkillGroup[];
  avatarSrc: string;
  githubUrl: string;
};
```

- [ ] **Step 1: 寫失敗的測試**

```ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { profile } from './profile';

describe('個人資料', () => {
  test('定位', () => {
    expect(profile.tagline).toBe('AI 應用 / 數據工程（ETL + Data Mart）');
  });
  test('不含出生日期', () => {
    expect('birthday' in profile).toBe(false);
    expect(readFileSync(join(__dirname, 'profile.ts'), 'utf8')).not.toMatch(/\d{4}\/\d{2}\/\d{2}/);
  });
  test('Skills 八組依序', () => {
    expect(profile.skillGroups.map((g) => g.label)).toEqual([
      'AI / LLM',
      'Data Engineering',
      'Database & Search',
      'Backend',
      'Cloud & DevOps',
      'Data Acquisition',
      'Frontend',
      'Workflow',
    ]);
  });
  test('經歷四筆，新到舊', () => {
    expect(profile.experience.map((e) => e.period)).toEqual([
      '2025/9 – 現在',
      '2022/7 – 2025/8',
      '2021/9 – 2025/7',
      '2016/9 – 2021/7',
    ]);
  });
});
```

- [ ] **Step 2: 確認失敗**

Run: `npm test -- src/data/profile.test.ts`
Expected: 四項全 FAIL。

- [ ] **Step 3: 改型別與 `profile.ts`**

值全部照 spec：`tagline`、`description`（第 1 節草稿）、`experienceLength: '4 年 5 個月'`、`certification: 'Claude Certified Architect – Foundations（2026/11）'`、`experience` 四筆（第 2 節表格；大數據、BigGo、學士三筆帶 `summary`，碩士不帶）、`skillGroups`（第 3 節表格，項目逐字照表）。移除 `birthday`。

- [ ] **Step 4: 改 `About.tsx`**

四張卡片：Education（`school`）、Currently（`company`）、Experience（`experienceLength`）、Certification（`certification`）。刪掉讀 Languages 的程式。卡片下方加時間軸：`<ol>`，每筆顯示期間、單位、職稱或學位，有 `summary` 才顯示。樣式加在 `IntroductionPage.module.css`，窄螢幕時期間與內容上下排列。

- [ ] **Step 5: 改 `index.html`**

`description` 與 `og:description` 改為 `蘇禎佑（Chris Su）個人網站 — AI 應用 / 數據工程`。

- [ ] **Step 6: 確認通過**

Run: `npm test && npm run typecheck && npm run lint`
Expected: 全部通過。此時 `projects` 尚未改動，typecheck 不應受影響。

- [ ] **Step 7: Commit**

```bash
git add my-app/src/types my-app/src/data my-app/src/pages/IntroductionPage my-app/index.html
git commit -m "feat: 首頁定位改為 AI 應用 / 數據工程，About 加經歷時間軸"
```

---

### Task 4: Projects 區塊

**Files:**
- Modify: `my-app/src/types/index.ts`、`my-app/src/data/profile.ts`、`my-app/src/data/profile.test.ts`、`my-app/src/pages/IntroductionPage/Projects.tsx`、`ProjectCard.tsx`、`IntroductionPage.module.css`

**Interfaces:**
- Consumes: Task 2 的四個站內路徑。
- Produces:

```ts
export type Project = {
  title: string;
  description: string;
  tags: string[];
  notePath?: string;
  githubUrl?: string;
  liveUrl?: string;
};
// data/profile.ts
export const projects: Project[];       // 新的五張
export const earlyProjects: Project[];  // 原有五張，內容不變
```

- [ ] **Step 1: 寫失敗的測試**（加在 `profile.test.ts`）

```ts
import { noteCategories } from './notes';
import { earlyProjects, projects } from './profile';

describe('Projects', () => {
  const notePaths = noteCategories.flatMap((c) => c.notes.map((n) => `/notes/${c.key}/${n.slug}`));
  test('五張新卡片依序', () => {
    expect(projects.map((p) => p.title)).toEqual([
      'AI 應用',
      '數據工程',
      '資料擷取',
      'NBA Fantasy 資料倉儲',
      '這個網站',
    ]);
  });
  test('站內連結都指向存在的文章', () => {
    expect(projects.map((p) => p.notePath)).toEqual([
      '/notes/work/ai-applications',
      '/notes/work/data-engineering',
      '/notes/work/data-acquisition',
      '/notes/work/nba-fantasy-warehouse',
      undefined,
    ]);
    expect(projects.filter((p) => p.notePath && !notePaths.includes(p.notePath))).toEqual([]);
  });
  test('每張卡片至少有一個連結', () => {
    expect([...projects, ...earlyProjects].filter((p) => !p.notePath && !p.githubUrl)).toEqual([]);
  });
  test('新卡片符合格式規範的字數上限', () => {
    expect(projects.filter((p) => [...p.title].length > 20 || [...p.description].length > 60 || p.tags.length > 3)).toEqual([]);
  });
  test('早期作品五張照舊', () => {
    expect(earlyProjects.map((p) => p.title)).toEqual([
      'SocialMedia',
      'Game',
      'RandomSelectMealApp',
      'ReactNative_game_app',
      'CrawlerData',
    ]);
  });
});
```

- [ ] **Step 2: 確認失敗**

Run: `npm test -- src/data/profile.test.ts`
Expected: 「Projects」四項 FAIL（`earlyProjects` 尚不存在）。

- [ ] **Step 3: 改型別與資料**

新五張的說明與 tags 逐字照 spec 第 4 節的表格；GitHub 連結只有「NBA Fantasy 資料倉儲」與「這個網站」有。原本的五筆改名為 `earlyProjects`，內容不動。

- [ ] **Step 4: 改 `ProjectCard.tsx` 與 `Projects.tsx`**

`ProjectCard`：有 `notePath` 時標題是 `<Link to={notePath}>`，否則維持純文字；GitHub 圖示在 `githubUrl` 存在時才渲染；兩個連結是並列的兄弟節點。`Projects`：先列 `projects`，再一個小標「早期作品」（`<h3>`），再列 `earlyProjects`；早期作品那段的樣式比前段輕（例如字級或留白縮小，由實作者定）。區塊的 `id="projects"` 保留。

- [ ] **Step 5: 確認通過**

Run: `npm test && npm run typecheck && npm run lint`
Expected: 全部通過。

- [ ] **Step 6: Commit**

```bash
git commit -am "feat: Projects 改為五張案例卡片加早期作品"
```

---

### Task 5: Hero 的「View Projects」

**Files:**
- Modify: `my-app/src/pages/IntroductionPage/Hero.tsx`、`IntroductionPage.module.css`（若按鈕需要重設樣式）

沒有 DOM 測試環境（不加依賴），這個 task 以瀏覽器重現與驗證取代 RED/GREEN。

- [ ] **Step 1: 重現**

Run: `npm run dev`，開首頁，先往下捲一點再回頂端，點「View Projects →」。
Expected（缺陷）：網址的 hash 變成 `#projects` 後被導回 `#/introduction`，頁面沒有停在 Projects 區塊，瀏覽器歷史多一筆。若實際行為正常，記錄觀察結果並跳過本 task。

- [ ] **Step 2: 修正**

把 `<a href="#projects">` 換成 `<button type="button">`，點擊時 `document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' })`，沿用 `btnPrimary` 樣式（與 `NotesPage/TableOfContents.tsx` 同一做法）。

- [ ] **Step 3: 驗證**

同 Step 1 的操作。
Expected: 捲到 Projects 區塊，網址維持 `#/introduction`，按上一頁不會回到同一頁。

- [ ] **Step 4: Commit**

```bash
git commit -am "fix: View Projects 改為捲動，不再被 HashRouter 當成路由"
```

---

### Task 6: 文件與舊文件裡的出生日期

**Files:**
- Modify: `my-app/README.md`、`todo.md`
- Modify: `docs/superpowers/specs/2026-06-09-site-wide-redesign.md:321`、`docs/superpowers/plans/2026-06-09-site-wide-redesign.md:745`、`docs/superpowers/plans/2026-06-08-chrissu-revamp.md:477`

- [ ] **Step 1: 改掉三份舊文件裡的日期**

三處都是 `birthday: '<日期>',`，把值改成 `'YYYY/MM/DD'`。

Run: `grep -rnE "[0-9]{4}/[0-9]{2}/[0-9]{2}" docs my-app/src my-app/index.html | grep -i birth`
Expected: 只剩 `'YYYY/MM/DD'` 的三行。

```bash
git commit -am "docs: 移除舊 spec 與 plan 裡的出生日期"
```

- [ ] **Step 2: 更新 `my-app/README.md` 與專案 `CLAUDE.md`**

`CLAUDE.md` 的「限制和規則」加一條：新增或修改網站內容前先讀 `docs/content-guide.md`。

結構說明補上 `notes/work/`、`data/notes.test.ts`、`data/profile.test.ts`；首頁子元件的描述若因時間軸而失真一併改；說明案例文章的事實來源規則指向 spec。

- [ ] **Step 3: 更新 `todo.md`**

「內容」一節移除已處理的三項（Projects 描述太薄、About 公開完整生日，以及 Task 1 已移除的那項）；標題的「主要問題處理完再討論」拿掉。新增：「4 年 5 個月」是靜態文字需手動更新；Tools 頁是否拿掉待決定。

```bash
git commit -am "docs: 更新 README 與 todo.md"
```

---

### Task 7: 整體驗證

- [ ] **Step 1: 指令**

Run: `npm run lint && npm run typecheck && npm test && npm run build`
Expected: 全部通過，build 沒有超過 500 kB 的警告。

- [ ] **Step 2: 隱私檢查**

Run（在 repo 根目錄）: `grep -rnE "09[0-9]{2}-?[0-9]{3}-?[0-9]{3}|[0-9]{4}/[0-9]{2}/[0-9]{2}" my-app/dist my-app/src`
Expected: 沒有電話或出生日期。文章裡的「2026/11」這類年月不算。

- [ ] **Step 3: 瀏覽器實測（`npm run preview`，淺色與深色各一輪）**

- 首頁：tagline、四張 About 卡片、時間軸、八組 Skills、五張卡片加早期作品。
- 四張卡片的標題連結各自開到對應文章；NBA 與「這個網站」的 GitHub 圖示開新分頁；鍵盤 Tab 可分別聚焦標題與圖示。
- 四篇文章：目錄列出小節、點目錄會捲動、表格正常；數據工程那篇連到資料擷取的站內連結可用。
- 筆記頁：側欄與 landing 只有「案例」與「Cheatsheet」，篇數為 4 與 2，全站找不到「待補」。
- 舊網址 `#/notes/crawling/scrapy-notes` 顯示「找不到這篇筆記」，`#/notes/crawling` 導回 `#/notes`。
- 手機寬度：若能縮窗就測時間軸與卡片；不能就在回報中明說沒測。

- [ ] **Step 4: 回報**

列出每項實測結果與沒測到的項目，不以「應該可以」代替。
