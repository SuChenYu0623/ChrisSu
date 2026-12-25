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

describe('案例分類', () => {
  const work = noteCategories[0];
  const slugs = ['ai-applications', 'data-engineering', 'data-acquisition', 'nba-fantasy-warehouse'];
  test('排在第一個，四篇依序', () => {
    expect(work.key).toBe('work');
    expect(work.label).toBe('案例');
    expect(work.notes.map((n) => n.slug)).toEqual(slugs);
  });
  test.each(slugs)('%s 照固定結構', (slug) => {
    const md = readFileSync(join(notesDir, 'work', `${slug}.md`), 'utf8');
    const lines = md.split('\n');
    const h2 = lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim());
    expect(h2.slice(0, 4)).toEqual(['目的', '遇到的問題', '做法', '成果']);
    expect(h2.slice(4).filter((h) => !['取捨與限制', '相關'].includes(h))).toEqual([]);
    // 標題下要有一行引用格式的結論
    expect(lines.slice(1, 4).some((l) => l.startsWith('> '))).toBe(true);
  });
});
