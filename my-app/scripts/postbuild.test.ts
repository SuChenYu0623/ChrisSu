import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { postbuild } from './postbuild';

let dir: string;
const write = (path: string, content: string) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), content);
};
const read = (path: string) => readFileSync(join(dir, path), 'utf8');

// 模擬 react-router build 的輸出：預先渲染的檔案在 <子路徑>/ 底下，fallback 在最外層
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'postbuild-'));
  write('index.html', 'FALLBACK');
  write('robots.txt', 'User-agent: *\nDisallow:\n');
  write('assets/app.js', '');
  write('Base/index.html', '<h1>首頁</h1>');
  write('Base/notes/a/index.html', '<h1>筆記 A</h1>');
  write('Base/notes/a.data', 'DATA');
});

const run = (over: Partial<Parameters<typeof postbuild>[0]> = {}) =>
  postbuild({
    clientDir: dir,
    base: '/Base/',
    paths: ['/', '/notes/a'],
    expectedText: { '/notes/a': '筆記 A' },
    ...over,
  });

describe('postbuild', () => {
  it('fallback 改名為 404.html，預先渲染的檔案搬到最外層', () => {
    run();
    expect(read('404.html')).toBe('FALLBACK');
    expect(read('index.html')).toBe('<h1>首頁</h1>');
    expect(read('notes/a/index.html')).toBe('<h1>筆記 A</h1>');
    expect(read('notes/a.data')).toBe('DATA');
    expect(existsSync(join(dir, 'Base'))).toBe(false);
    expect(existsSync(join(dir, 'assets/app.js'))).toBe(true);
  });

  it('有頁面沒被預先渲染時丟錯', () => {
    expect(() => run({ paths: ['/', '/notes/a', '/notes/b'] })).toThrow('/notes/b');
  });

  it('頁面的 HTML 沒有預期的文字時丟錯', () => {
    expect(() => run({ expectedText: { '/notes/a': '另一個標題' } })).toThrow('/notes/a');
  });

  it('有網域時產生 sitemap.xml 並在 robots.txt 加上位置，網址帶結尾斜線', () => {
    run({ origin: 'https://example.github.io' });
    const sitemap = read('sitemap.xml');
    expect(sitemap).toContain('<loc>https://example.github.io/Base/</loc>');
    expect(sitemap).toContain('<loc>https://example.github.io/Base/notes/a/</loc>');
    expect(read('robots.txt')).toContain('Sitemap: https://example.github.io/Base/sitemap.xml');
  });

  it('沒有網域時不產生 sitemap.xml，robots.txt 不變', () => {
    run();
    expect(existsSync(join(dir, 'sitemap.xml'))).toBe(false);
    expect(read('robots.txt')).toBe('User-agent: *\nDisallow:\n');
  });
});
