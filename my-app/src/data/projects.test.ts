import { describe, expect, test } from 'vitest';
import { findCategory, findProject, projectCategories, projectPath } from './projects';
import { noteCategories } from './notes';
import { extractHeadings } from '../lib/extractHeadings';

const prefix = '../pages/ProjectsPage/projects/';
const files = import.meta.glob<string>('../pages/ProjectsPage/projects/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const notePrefix = '../pages/NotesPage/notes/';
const noteFiles = import.meta.glob<string>('../pages/NotesPage/notes/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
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
  test('每個大類至少一個專案', () => {
    expect(projectCategories.filter((c) => c.projects.length === 0)).toEqual([]);
  });
  test('索引與 md 檔一一對應', () => {
    expect(listed.filter((p) => !onDisk.includes(p))).toEqual([]);
    expect(onDisk.filter((p) => !listed.includes(p))).toEqual([]);
  });
  test('字數上限', () => {
    expect(
      all.filter(
        ({ p }) => [...p.title].length > 20 || [...p.summary].length > 60 || p.tags.length > 4,
      ),
    ).toEqual([]);
    expect(
      projectCategories.filter((c) => c.tags.length > 3 || [...c.description].length > 60),
    ).toEqual([]);
  });
  test('公司專案沒有 GitHub 連結，個人專案的連結在自己的帳號下', () => {
    expect(all.filter(({ p }) => p.source === 'company' && p.githubUrl)).toEqual([]);
    expect(
      all.filter(
        ({ p }) =>
          p.source === 'personal' && !p.githubUrl?.startsWith('https://github.com/SuChenYu0623/'),
      ),
    ).toEqual([]);
    expect(
      all.filter(
        ({ c, p }) =>
          p.source === 'company' && files[`${prefix}${c.key}/${p.slug}.md`].includes('github.com/'),
      ),
    ).toEqual([]);
  });
  test('overviewNotePath 指向存在的筆記', () => {
    const notePaths = noteCategories.flatMap((c) =>
      c.notes.map((n) => `/notes/${c.key}/${n.slug}`),
    );
    expect(
      projectCategories.filter(
        (c) => c.overviewNotePath && !notePaths.includes(c.overviewNotePath),
      ),
    ).toEqual([]);
  });
  test('findCategory、findProject、projectPath', () => {
    expect(findCategory('data-engineering')?.label).toBe('數據工程');
    expect(findCategory('nope')).toBeUndefined();
    expect(findCategory(undefined)).toBeUndefined();
    expect(findProject('data-engineering', 'nba-fantasy-warehouse')?.project.title).toBe(
      'NBA Fantasy 資料倉儲',
    );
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
    expect(lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim())).toEqual([
      '專案簡介',
      '流程設計',
      '使用技術',
      '技術難點',
    ]);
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

describe('站內連結都指向存在的頁面與小標', () => {
  // 路徑 → 該頁有哪些小標 id；分類頁沒有內文
  const pages = new Map<string, string[]>([
    ...projectCategories.map((c): [string, string[]] => [projectPath(c.key), []]),
    ...all.map(({ c, p }): [string, string[]] => [
      projectPath(c.key, p.slug),
      extractHeadings(files[`${prefix}${c.key}/${p.slug}.md`] ?? '').map((h) => h.id),
    ]),
    ...noteCategories.flatMap((c) =>
      c.notes.map((n): [string, string[]] => [
        `/notes/${c.key}/${n.slug}`,
        extractHeadings(noteFiles[`${notePrefix}${c.key}/${n.slug}.md`] ?? '').map((h) => h.id),
      ]),
    ),
  ]);
  test.each(Object.entries({ ...files, ...noteFiles }))('%s', (_path, md) => {
    // 站內連結寫成 /notes/…、/projects/…，可以加 #小標；同一頁的小標寫成 #小標。
    // 舊的 #/… 寫法不能再出現
    const links = [...md.matchAll(/\]\(([#/][^)]*)\)/g)].map((m) => m[1]);
    const own = extractHeadings(md).map((h) => h.id);
    const broken = links.filter((link) => {
      const [path, id] = link.split('#');
      const ids = path ? pages.get(path) : own;
      return !ids || (id !== undefined && !ids.includes(id));
    });
    expect(broken).toEqual([]);
  });
});
