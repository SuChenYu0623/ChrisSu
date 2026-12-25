# Bug 修正與工具頁重做 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修掉全站評估找到的 7 個 bug，並把工具頁的外觀與操作方式整理到和其他頁一致，解析邏輯有單元測試且 CI 會跑。

**Architecture:** 兩個工具的解析與比對邏輯從元件抽成 `src/lib/` 的純函式，用 vitest 以 TDD 寫；元件只管狀態與畫面。`TextArea` 改用 `--app-*` tokens，複製按鈕全站共用 `components/CopyButton`。筆記標題 id 以 `extractHeadings` 為唯一來源，render 時用標題所在行號查表，不在 render 中產生。

**Tech Stack:** Vite 8、React 19、TypeScript 6 strict、CSS Modules、react-markdown 10、react-router-dom 6。**新增依賴**：`json5`（dependency）、`vitest`（devDependency）。

**Spec:** `docs/superpowers/specs/2026-12-25-bugfix-and-tools-redesign.md`

**Working directory:** 指令一律在 `/Users/admin/Desktop/myProject/ChrisSu/my-app` 執行；`git` 路徑以 repo 根目錄為準。

## Global Constraints

- 範圍只有 spec 列的 7 個 bug、工具頁外觀、解析邏輯測試。不碰筆記內容、shiki / 路由拆分、部署流程、Node 版本、SEO，不新增工具。
- 新增依賴只有 `json5` 與 `vitest`，不加其他套件（不加 jsdom、testing-library）。
- 工具頁不得出現寫死的顏色值；顏色一律用 `src/styles/tokens.css` 的 `--app-*` 變數。
- 解析失敗時必須顯示錯誤訊息並清空上一次的結果。
- 不留死碼：被取代的檔案整個刪除（`hooks/useCopyToClipboard.ts`、`images/copy.png`）。
- 介面文字、code comment、commit message 用繁體中文（台灣用語），技術術語保持原文。
- 一個邏輯改動一個 commit；commit message 結尾加 `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`。
- 每個 task 結束前 `npm run lint && npm run typecheck && npm run test` 都要通過。

## Review Focus

spec 沒寫、但使用者很可能遇到的輸入，各自的測試已加進所屬 task：

1. **不指定 key 比對物件陣列**：`[{a:1},{a:1}]` 應視為重複。現行用 `===` 比對，永遠不重複。→ Task 2
2. **指定 key 時陣列裡混有 `null`、數字或缺該 key 的物件**：不應丟例外。→ Task 2
3. **cookie 字串前後有空白、換行，或結尾多一個 `;`**（從 DevTools 複製常見）：不應產生空 key。→ Task 1
4. **同一份 cookie 裡 key 重複**：以後出現的為準，結果表不應出現重複列。→ Task 1
5. **筆記內文的 code block 裡有 `## ` 開頭的行**：不應被當成標題，也不應讓後面標題的 id 錯位。→ Task 4

## File Structure

| 檔案 | 動作 | 責任 |
|---|---|---|
| `src/lib/cookieDiff.ts` | 新增 | cookie 字串解析、兩份 cookie 的差異 |
| `src/lib/cookieDiff.test.ts` | 新增 | 上述測試 |
| `src/lib/findDuplicates.ts` | 新增 | 陣列輸入解析（json5）、重複 / 不重複分組 |
| `src/lib/findDuplicates.test.ts` | 新增 | 上述測試 |
| `src/lib/extractHeadings.ts` | 修改 | `Heading` 多帶行號 |
| `src/lib/extractHeadings.test.ts` | 新增 | 標題抽取測試 |
| `src/components/CopyButton.tsx`、`.module.css` | 從 `pages/NotesPage/` 搬移 | 全站共用的複製按鈕 |
| `src/components/TextArea.tsx`、`.module.css` | 改寫 | 有標題、複製鈕的輸入 / 唯讀文字框 |
| `src/pages/ToolsPage/tools/CheckCookieDiff.tsx` | 改寫 | cookie 工具畫面 |
| `src/pages/ToolsPage/tools/CheckDuplicationItems.tsx` | 改寫 | 重複元素工具畫面 |
| `src/pages/ToolsPage/index.tsx`、`ToolsPage.module.css` | 修改 | 未知路由導回、內容限寬、錯誤訊息樣式 |
| `src/pages/NotesPage/Note.tsx`、`TableOfContents.tsx`、`CodeBlock.tsx` | 修改 | 標題 id、目錄捲動、無語言 code block |
| `src/hooks/useCopyToClipboard.ts`、`src/images/copy.png` | 刪除 | 已無引用 |
| `package.json`、`.github/workflows/ci.yml`、`README.md` | 修改 | test script、CI 步驟、文件 |

---

### Task 1: vitest 設定與 cookie 差異邏輯

**Files:**
- Modify: `my-app/package.json`
- Modify: `.github/workflows/ci.yml`
- Create: `my-app/src/lib/cookieDiff.ts`
- Test: `my-app/src/lib/cookieDiff.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type CookiePair = [key: string, value: string];
  export type CookieDiffStatus = 'added' | 'removed' | 'modified';
  export type CookieDiffRow = {
    key: string;
    before?: string;
    after?: string;
    status: CookieDiffStatus;
  };
  export function parseCookies(input: string): CookiePair[];
  export function diffCookies(before: CookiePair[], after: CookiePair[]): CookieDiffRow[];
  ```

- [ ] **Step 1: 安裝 vitest 並加 script**

  Run: `npm install -D vitest`
  在 `package.json` 的 `scripts` 加 `"test": "vitest run"`。不需要設定檔（預設抓 `src/**/*.test.ts`、node 環境）。

- [ ] **Step 2: 寫失敗的測試** `src/lib/cookieDiff.test.ts`

  ```ts
  import { describe, expect, it } from 'vitest';
  import { diffCookies, parseCookies } from './cookieDiff';

  describe('parseCookies', () => {
    it('分號後有沒有空白都能切分', () => {
      expect(parseCookies('a=1; b=2;c=3')).toEqual([['a', '1'], ['b', '2'], ['c', '3']]);
    });
    it('值裡的 = 只切第一個', () => {
      expect(parseCookies('tok=x=y')).toEqual([['tok', 'x=y']]);
    });
    it('忽略空項目、前後空白與換行、結尾分號', () => {
      expect(parseCookies('  a=1;\n b=2; ;')).toEqual([['a', '1'], ['b', '2']]);
    });
    it('沒有 = 的項目當成值為空字串的 key', () => {
      expect(parseCookies('flag; a=1')).toEqual([['flag', ''], ['a', '1']]);
    });
    it('key 重複時以後出現的為準，位置維持第一次出現處', () => {
      expect(parseCookies('a=1; b=2; a=9')).toEqual([['a', '9'], ['b', '2']]);
    });
    it('空字串回傳空陣列', () => {
      expect(parseCookies('   ')).toEqual([]);
    });
  });

  describe('diffCookies', () => {
    it('回報修改、消失、新增，相同的不列', () => {
      const before = parseCookies('a=1; b=2;c=3; tok=x=y');
      const after = parseCookies('a=1; b=9; d=4; tok=x=y');
      expect(diffCookies(before, after)).toEqual([
        { key: 'b', before: '2', after: '9', status: 'modified' },
        { key: 'c', before: '3', status: 'removed' },
        { key: 'd', after: '4', status: 'added' },
      ]);
    });
    it('完全相同回傳空陣列', () => {
      expect(diffCookies(parseCookies('a=1'), parseCookies('a=1'))).toEqual([]);
    });
  });
  ```

- [ ] **Step 3: 確認測試失敗**

  Run: `npm run test`
  Expected: FAIL，找不到 `./cookieDiff`。

- [ ] **Step 4: 實作 `src/lib/cookieDiff.ts`**

  照 Interfaces 的簽名實作。`diffCookies` 的列順序：先依 `before` 的順序列出 modified / removed，再依 `after` 的順序列出 added。

- [ ] **Step 5: 確認測試通過**

  Run: `npm run test`
  Expected: PASS，8 個測試。

- [ ] **Step 6: CI 加測試步驟**

  `.github/workflows/ci.yml` 在 `- run: npm run typecheck` 之後加一行 `- run: npm run test`。

- [ ] **Step 7: Commit**

  ```bash
  git add my-app/package.json my-app/package-lock.json my-app/src/lib/cookieDiff.ts my-app/src/lib/cookieDiff.test.ts .github/workflows/ci.yml
  git commit -m "feat(tools): 抽出 cookie 差異邏輯並加上 vitest 測試"
  ```

---

### Task 2: 重複元素邏輯（json5）

**Files:**
- Modify: `my-app/package.json`
- Create: `my-app/src/lib/findDuplicates.ts`
- Test: `my-app/src/lib/findDuplicates.test.ts`

**Interfaces:**
- Produces:
  ```ts
  /** 解析失敗或結果不是陣列時丟 Error，message 可直接顯示給使用者 */
  export function parseArrayInput(input: string): unknown[];
  export function splitDuplicates(
    items: unknown[],
    key?: string,
  ): { repeated: unknown[]; unique: unknown[] };
  ```

- [ ] **Step 1: 安裝 json5**

  Run: `npm install json5`

- [ ] **Step 2: 寫失敗的測試** `src/lib/findDuplicates.test.ts`

  ```ts
  import { describe, expect, it } from 'vitest';
  import { parseArrayInput, splitDuplicates } from './findDuplicates';

  describe('parseArrayInput', () => {
    it('接受標準 JSON', () => {
      expect(parseArrayInput('[1, 2, "a"]')).toEqual([1, 2, 'a']);
    });
    it('接受無引號 key、單引號字串、值含 https://、尾逗號', () => {
      expect(parseArrayInput("[{id:1,url:'https://a.com/x'},]")).toEqual([
        { id: 1, url: 'https://a.com/x' },
      ]);
    });
    it('無法解析時丟錯', () => {
      expect(() => parseArrayInput('not json')).toThrow();
    });
    it('不是陣列時丟「輸入必須是陣列」', () => {
      expect(() => parseArrayInput('{a:1}')).toThrow('輸入必須是陣列');
    });
  });

  describe('splitDuplicates', () => {
    it('第一次出現的歸 unique，之後再出現的歸 repeated', () => {
      expect(splitDuplicates([1, 2, 2, 3, 3, 3])).toEqual({
        repeated: [2, 3, 3],
        unique: [1, 2, 3],
      });
    });
    it('指定 key 時依該欄位比對', () => {
      const items = [
        { id: 1, url: 'https://a.com/x' },
        { id: 1, url: 'b' },
        { id: 2, url: 'c' },
      ];
      expect(splitDuplicates(items, 'id')).toEqual({
        repeated: [items[1]],
        unique: [items[0], items[2]],
      });
    });
    it('不指定 key 時，內容相同的物件視為重複', () => {
      expect(splitDuplicates([{ a: 1 }, { a: 1 }]).repeated).toEqual([{ a: 1 }]);
    });
    it('不同型別但字面相近的值不算重複', () => {
      expect(splitDuplicates([1, '1']).repeated).toEqual([]);
    });
    it('指定 key 時遇到 null、非物件、缺 key 的項目不丟錯，視為同一組', () => {
      const result = splitDuplicates([null, 5, { x: 1 }, { id: 1 }], 'id');
      expect(result.unique).toEqual([null, { id: 1 }]);
      expect(result.repeated).toEqual([5, { x: 1 }]);
    });
    it('key 為空字串等同不指定', () => {
      expect(splitDuplicates([1, 1], '')).toEqual({ repeated: [1], unique: [1] });
    });
  });
  ```

- [ ] **Step 3: 確認測試失敗**

  Run: `npm run test`
  Expected: FAIL，找不到 `./findDuplicates`。

- [ ] **Step 4: 實作 `src/lib/findDuplicates.ts`**

  - `parseArrayInput`：`JSON5.parse(input)`；結果用 `Array.isArray` 檢查，不是就 `throw new Error('輸入必須是陣列')`。json5 自己的錯誤原樣往外丟。
  - `splitDuplicates`：比對值為 `key` 有值時取 `item[key]`（item 不是物件或為 null 時當 `undefined`），否則取 item 本身；用 `JSON.stringify(比對值)` 當識別字串、以 `Set` 記錄看過的。`undefined` 的 `JSON.stringify` 結果是 `undefined`，直接放進 `Set` 即可。

- [ ] **Step 5: 確認測試通過**

  Run: `npm run test`
  Expected: PASS，累計 18 個測試。

- [ ] **Step 6: Commit**

  ```bash
  git add my-app/package.json my-app/package-lock.json my-app/src/lib/findDuplicates.ts my-app/src/lib/findDuplicates.test.ts
  git commit -m "feat(tools): 抽出重複元素邏輯，改用 json5 解析輸入"
  ```

---

### Task 3: 共用 CopyButton 與 TextArea 改寫

這個 task 改掉 `TextArea` 的 props，兩個工具元件會暫時編譯不過，所以工具畫面的改寫放在同一個 task，一起 commit。

**Files:**
- Move: `my-app/src/pages/NotesPage/CopyButton.tsx` → `my-app/src/components/CopyButton.tsx`
- Move: `my-app/src/pages/NotesPage/CopyButton.module.css` → `my-app/src/components/CopyButton.module.css`
- Modify: `my-app/src/pages/NotesPage/CodeBlock.tsx`（import 路徑）
- Modify: `my-app/src/components/TextArea.tsx`、`my-app/src/components/TextArea.module.css`
- Modify: `my-app/src/pages/ToolsPage/tools/CheckCookieDiff.tsx`
- Modify: `my-app/src/pages/ToolsPage/tools/CheckDuplicationItems.tsx`
- Modify: `my-app/src/pages/ToolsPage/index.tsx`
- Modify: `my-app/src/pages/ToolsPage/ToolsPage.module.css`
- Delete: `my-app/src/hooks/useCopyToClipboard.ts`、`my-app/src/images/copy.png`

**Interfaces:**
- Consumes: Task 1 的 `parseCookies`、`diffCookies`、`CookieDiffRow`、`CookieDiffStatus`；Task 2 的 `parseArrayInput`、`splitDuplicates`。
- Produces:
  ```ts
  // components/CopyButton.tsx — 簽名不變
  export function CopyButton({ text }: { text: string }): JSX.Element;

  // components/TextArea.tsx
  type TextAreaProps = {
    label: string;        // 顯示的標題
    name: string;         // 表單欄位名，也用來產生 id
    value: string;
    placeholder?: string;
    readOnly?: boolean;
    onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  };
  export function TextArea(props: TextAreaProps): JSX.Element;
  ```

- [ ] **Step 1: 搬移 CopyButton**

  用 `git mv` 搬兩個檔案到 `src/components/`，把 `CodeBlock.tsx` 的 import 改成 `'../../components/CopyButton'`。
  Run: `npm run typecheck`
  Expected: 0 個錯誤。

- [ ] **Step 2: 改寫 `TextArea.tsx`**

  - 照 Interfaces 的 props。`value` 一律是字串，元件內不再做 `JSON.stringify`。
  - 標題用 `<label htmlFor>` 連到 `<textarea id>`，id 由 `name` 產生。
  - 右上角放 `<CopyButton text={value} />`，移除 `useCopyToClipboard` 與 `copy.png`。
  - 唯讀框用 `readOnly` 屬性，不用 `disabled`（`disabled` 無法選取文字，也無法用鍵盤聚焦）。
  - `spellCheck={false}`。

- [ ] **Step 3: 改寫 `TextArea.module.css`**

  全部改用 `--app-*` tokens，移除 `#9d9d9d` 與所有 `--color-*`：

  | 部位 | 樣式 |
  |---|---|
  | 外框 | `1px solid var(--app-border)`、`border-radius: var(--radius-md)`、`overflow: hidden`、`background: var(--app-bg-elevated)` |
  | 標題列 | 底色 `var(--app-bg-subtle)`、下邊框 `var(--app-border)`、標題 13px / 600 / `var(--app-fg-soft)` |
  | 輸入區 | `background: var(--app-bg-code)`、`color: var(--app-fg)`、`font-family: var(--app-font-mono)`、14px、`line-height: 1.5`、無邊框、`resize: none` |
  | placeholder | `color: var(--app-fg-faint)` |
  | focus | 外框用 `:focus-within` 套 `border-color: var(--app-accent)` 與 `box-shadow: 0 0 0 3px var(--app-accent-soft)`（和 `ToolsPage.module.css` 的 `.input:focus` 一致） |
  | 唯讀 | 輸入區底色改 `var(--app-bg-subtle)`，其餘相同 |

- [ ] **Step 4: 改寫 `CheckDuplicationItems.tsx`**

  - 狀態：`code`、`key`、`repeated: unknown[] | null`、`unique: unknown[] | null`、`error: string | null`。
  - 按下「檢查」：`code.trim()` 為空 → 結果設回 `null`、`error` 設 `null`。否則 `try { splitDuplicates(parseArrayInput(code), key) }`；`catch` 時結果設回 `null`、`error` 設為 `無法解析：${訊息}`。移除元件內的 `cleanCode` 與 `console.error`。
  - 三個 `TextArea`：

    | label | name | 其他 |
    |---|---|---|
    | 輸入陣列 | `code` | placeholder `[{ id: 1, name: 'a' }, { id: 1, name: 'b' }]` |
    | 重複的項目 | `repeated` | `readOnly`，值為 `JSON.stringify(repeated, null, 2)`，`null` 時為空字串 |
    | 不重複的項目 | `unique` | 同上 |

  - 操作列：文字「比對的 key（選填，純值陣列留空）」、key 輸入框 placeholder `id`、按鈕「檢查」。
  - `error` 有值時在操作列下方顯示 `<p role="alert" className={styles.error}>`。

- [ ] **Step 5: 改寫 `CheckCookieDiff.tsx`**

  - 狀態：`before`、`after`、`rows: CookieDiffRow[] | null`。
  - 按下「檢查」：兩個輸入都為空 → `rows` 設 `null`；否則 `diffCookies(parseCookies(before), parseCookies(after))`。這個工具沒有解析失敗的情況，不需要 `try/catch` 與 `error`。
  - 兩個 `TextArea`：「原本的 cookie」（name `before`）、「新的 cookie」（name `after`），placeholder 都是 `sessionid=abc123; theme=dark`。
  - 結果：`rows` 為 `null` 不顯示；空陣列顯示 `<p className={styles.empty}>兩組 cookie 相同</p>`；否則顯示表格，欄位標題「Cookie／原本的值／新的值／狀態」。
  - 狀態文字對照：`added` → 新增、`removed` → 消失、`modified` → 修改。

- [ ] **Step 6: `ToolsPage.module.css` 與未知路由**

  - `.toolContainer` 與 `.landing` 的 `max-width` 改 `1100px`（維持 `margin: 0 auto`）。
  - 新增 `.error`（14px、`color: var(--app-accent)`、`margin: 0`）與 `.empty`（14px、`color: var(--app-fg-muted)`、`margin: 0`）。
  - 表格的 `th` 移除 `text-transform: uppercase`（中文標題用不到）。
  - `ToolsPage/index.tsx` 加 `<Route path="*" element={<Navigate to="/tools" replace />} />`。

- [ ] **Step 7: 刪除死碼**

  ```bash
  git rm my-app/src/hooks/useCopyToClipboard.ts my-app/src/images/copy.png
  ```
  Run: `grep -rn "useCopyToClipboard\|copy.png\|#9d9d9d\|--color-" src` → 無輸出。

- [ ] **Step 8: 靜態檢查**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過。

- [ ] **Step 9: 瀏覽器驗證**

  `BROWSER=none npm run dev`，開 `http://localhost:3000/ChrisSu/`，淺色與深色各做一次：

  | 操作 | 預期 |
  |---|---|
  | `#/tools/duplication-check` 貼 `[{id:1,url:'https://a.com/x'},{id:1,url:"b"},{id:2,url:'c'}]`、key 填 `id`、按檢查 | 重複 1 筆、不重複 2 筆 |
  | 把輸入改成 `not json` 再按檢查 | 顯示「無法解析：…」，兩個結果框清空 |
  | 清空輸入再按檢查 | 無錯誤訊息，結果框為空 |
  | `#/tools/cookie-diff` 貼 `a=1; b=2;c=3; tok=x=y` 與 `a=1; b=9; d=4; tok=x=y` | b 修改、c 消失、d 新增 |
  | 兩邊貼相同內容 | 顯示「兩組 cookie 相同」 |
  | 按任一複製鈕 | 按鈕變「已複製 ✓」，沒有對話框 |
  | `#/tools/nope` | 回到工具總覽 |
  | 開一篇有 code block 的筆記 | 複製鈕位置與行為不變 |
  | Tab 鍵走過輸入框 | 有清楚的 focus 外框 |

- [ ] **Step 10: Commit**（拆兩個）

  ```bash
  git add my-app/src/components/CopyButton.tsx my-app/src/components/CopyButton.module.css my-app/src/pages/NotesPage
  git commit -m "refactor: CopyButton 搬到 components 供全站共用"

  git add -A my-app/src
  git commit -m "feat(tools): 工具頁重做外觀、錯誤提示與未知路由處理"
  ```

---

### Task 4: 筆記標題 id、目錄捲動、無語言 code block

**Files:**
- Modify: `my-app/src/lib/extractHeadings.ts`
- Test: `my-app/src/lib/extractHeadings.test.ts`
- Modify: `my-app/src/pages/NotesPage/Note.tsx`
- Modify: `my-app/src/pages/NotesPage/TableOfContents.tsx`
- Modify: `my-app/src/pages/NotesPage/TableOfContents.module.css`
- Modify: `my-app/src/pages/NotesPage/CodeBlock.tsx`

**Interfaces:**
- Produces:
  ```ts
  export type Heading = { id: string; text: string; level: 2 | 3; line: number }; // line 從 1 起算
  export function extractHeadings(md: string): Heading[]; // 不再接收 slugger，內部自建
  ```

- [ ] **Step 1: 寫失敗的測試** `src/lib/extractHeadings.test.ts`

  ```ts
  import { describe, expect, it } from 'vitest';
  import { extractHeadings } from './extractHeadings';

  describe('extractHeadings', () => {
    it('抽出 ## 與 ###，帶 1 起算的行號', () => {
      expect(extractHeadings('# 標題\n\n## 基本指令\n內文\n### 細節')).toEqual([
        { id: '基本指令', text: '基本指令', level: 2, line: 3 },
        { id: '細節', text: '細節', level: 3, line: 5 },
      ]);
    });
    it('同名標題的 id 依序加上 -1、-2', () => {
      const ids = extractHeadings('## A\n## A\n## A').map((h) => h.id);
      expect(ids).toEqual(['a', 'a-1', 'a-2']);
    });
    it('code block 裡的 ## 不算標題，也不影響後面的 id', () => {
      expect(extractHeadings('```\n## A\n```\n## A')).toEqual([
        { id: 'a', text: 'A', level: 2, line: 4 },
      ]);
    });
    it('縮排在清單裡的 code block 也會跳過', () => {
      expect(extractHeadings('- code\n  ```\n## X\n  ```\n## Y').map((h) => h.text)).toEqual(['Y']);
    });
    it('重複呼叫結果相同', () => {
      const md = '## A\n## A';
      expect(extractHeadings(md)).toEqual(extractHeadings(md));
    });
  });
  ```

- [ ] **Step 2: 確認測試失敗**

  Run: `npm run test`
  Expected: FAIL（缺 `line`、縮排 code fence 未跳過）。

- [ ] **Step 3: 修改 `extractHeadings.ts`**

  移除 `slugger` 參數，函式內 `new GithubSlugger()`；code fence 判斷改成允許前置空白（`/^\s*```/`）；每筆結果加 `line`。

- [ ] **Step 4: 確認測試通過**

  Run: `npm run test`
  Expected: PASS，累計 23 個測試。

- [ ] **Step 5: 修改 `Note.tsx` 的標題 id**

  - `useMemo` 只算 `headings = extractHeadings(text)`，另建 `idByLine = new Map(headings.map((h) => [h.line, h.id]))`。移除 `GithubSlugger` 的 import 與 render 中所有 `slugger.slug()` 呼叫。
  - `h2` / `h3` 的 component 改收 `node`，以 `node?.position?.start.line` 查 `idByLine` 取得 id。查不到時不設 id。

- [ ] **Step 6: 修改 `Note.tsx` 的 code block 判斷**

  區塊 code 在 react-markdown 裡是 `<pre><code>`，行內 code 只有 `<code>`。改成：
  - `pre` component：取唯一子元素（`code`）的 `className` 與 `children`，語言用 `/language-(\w+)/` 取、取不到用 `'text'`，回傳 `<CodeBlock lang={...} code={String(children).replace(/\n$/, '')} />`。
  - `code` component：只負責行內，一律回傳 `<code className={styles.inlineCode}>`。

- [ ] **Step 7: `CodeBlock.tsx` 無語言時不顯示語言標籤**

  `lang === 'text'` 時不 render `.langLabel`。

- [ ] **Step 8: 修改 `TableOfContents.tsx` 的點擊行為**

  `<a href={`#${h.id}`}>` 改成 `<button type="button">`，`onClick` 執行 `document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })`。
  `TableOfContents.module.css` 裡 `.item a` 的三組規則改成 `.item button`，並補 `background: none; border: 0; padding: 0; font: inherit; text-align: left; width: 100%; cursor: pointer;`。
  標題被固定導覽列（64px）擋住時，在 `NotesPage.module.css` 的 `.h2`、`.h3` 加 `scroll-margin-top: 80px`。

- [ ] **Step 9: 靜態檢查**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過。

- [ ] **Step 10: 瀏覽器驗證**

  開 `#/notes/cheatsheet/javascript-commands`（這篇有 3 組同名標題與一個沒標語言的 code block）：

  | 操作 | 預期 |
  |---|---|
  | 在 console 執行 `[...document.querySelectorAll('h2[id],h3[id]')].map(h=>h.id)` | `基本指令`、`javascript-type`、`各型別整理`、`javascript-type-1`、`各型別整理-1`、`javascript-type-2`、`各型別整理-2`（dev 的 StrictMode 下也一樣） |
  | 逐一點目錄 7 個項目 | 各自捲到對應標題且不被導覽列擋住；網址維持 `#/notes/cheatsheet/javascript-commands` |
  | 捲動頁面 | 目錄的目前項目高亮照常移動 |
  | 看「基本指令」下的 code block | 是一整塊、有複製鈕、沒有語言標籤 |
  | 切換深色 / 淺色主題後再點目錄 | 仍然有效 |
  | 用 Tab 聚焦目錄項目按 Enter | 一樣會捲動 |
  | 開 `#/notes/cheatsheet/python-commands` | 有語言的 code block 照常上色、顯示語言標籤 |

- [ ] **Step 11: Commit**（拆兩個）

  ```bash
  git add my-app/src/lib/extractHeadings.ts my-app/src/lib/extractHeadings.test.ts my-app/src/pages/NotesPage/Note.tsx my-app/src/pages/NotesPage/TableOfContents.tsx my-app/src/pages/NotesPage/TableOfContents.module.css my-app/src/pages/NotesPage/NotesPage.module.css
  git commit -m "fix(notes): 目錄點擊改為捲動，標題 id 與目錄對齊"

  git add my-app/src/pages/NotesPage/Note.tsx my-app/src/pages/NotesPage/CodeBlock.tsx
  git commit -m "fix(notes): 沒標語言的 code block 以區塊顯示"
  ```
  兩個修正都動到 `Note.tsx`；用 `git add -p` 分開，分不乾淨就合成一個 commit 並在訊息列出兩項。

---

### Task 5: 文件更新與整體驗收

**Files:**
- Modify: `my-app/README.md`

- [ ] **Step 1: 更新 `README.md`**

  - 「常用指令」表加一列 `npm run test`｜單元測試（vitest）。
  - 「技術棧」的 CI 描述改成「lint + typecheck + test + build」。
  - 「專案結構」照實修正：`components/`（NavigationBar / TextArea / CopyButton / DefaultImage）、`hooks/`（useTheme）、新增 `lib/`（cookieDiff / findDuplicates / extractHeadings / shiki，含測試）。

- [ ] **Step 2: 整體驗收**

  Run: `npm run lint && npm run typecheck && npm run test && npm run build`
  Expected: 全部通過。
  再把 spec「驗收」一節的瀏覽器項目，在淺色與深色各完整走一次。

- [ ] **Step 3: Commit**

  ```bash
  git add my-app/README.md
  git commit -m "docs: README 補上測試指令並更新專案結構"
  ```
