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
