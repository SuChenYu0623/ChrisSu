import { describe, expect, it } from 'vitest';
import { allPaths } from './sitePaths';
import { projectCategories } from '../data/projects';
import { noteCategories } from '../data/notes';
import { albumIds } from '../data/albumIds';
import { albums } from '../data/photos';

describe('allPaths', () => {
  const paths = allPaths();

  it('包含首頁與四個專區的總覽', () => {
    expect(paths).toEqual(expect.arrayContaining(['/', '/projects', '/notes', '/tools', '/photos']));
  });

  it('包含每個專案大類與每一頁專案', () => {
    for (const cat of projectCategories) {
      expect(paths).toContain(`/projects/${cat.key}`);
      for (const p of cat.projects) expect(paths).toContain(`/projects/${cat.key}/${p.slug}`);
    }
  });

  it('包含每個筆記分類與每一篇筆記', () => {
    for (const cat of noteCategories) {
      expect(paths).toContain(`/notes/${cat.key}`);
      for (const n of cat.notes) expect(paths).toContain(`/notes/${cat.key}/${n.slug}`);
    }
  });

  it('包含每個工具與每本相簿', () => {
    expect(paths).toEqual(
      expect.arrayContaining([
        '/tools/cookie-diff',
        '/tools/duplication-check',
        '/photos/orange-cat-daily-1',
      ]),
    );
  });

  it('albumIds 與相簿資料一致', () => {
    expect(albumIds).toEqual(albums.map((a) => a.id));
  });

  it('沒有重複，也沒有結尾斜線', () => {
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.filter((p) => p !== '/' && p.endsWith('/'))).toEqual([]);
  });
});
