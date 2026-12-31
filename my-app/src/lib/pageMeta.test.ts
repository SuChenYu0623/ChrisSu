import { describe, expect, it } from 'vitest';
import { buildPageMeta, SITE_DESCRIPTION, SITE_TITLE } from './pageMeta';

const base = '/Base/';

describe('buildPageMeta', () => {
  it('有頁面標題時加上站名', () => {
    expect(buildPageMeta({ title: '專案', pathname: '/projects', base }).title).toBe(
      '專案 | Chris Su',
    );
  });

  it('沒有頁面標題時用站名，沒有描述時用全站描述', () => {
    const meta = buildPageMeta({ pathname: '/', base });
    expect(meta.title).toBe(SITE_TITLE);
    expect(meta.description).toBe(SITE_DESCRIPTION);
  });

  it('沒有網域時不輸出完整網址，圖片用相對路徑', () => {
    const meta = buildPageMeta({ pathname: '/projects', base });
    expect(meta.url).toBeUndefined();
    expect(meta.image).toBe('/Base/home_icon.jpg');
  });

  it('有網域時輸出帶結尾斜線的完整網址與絕對路徑的圖片', () => {
    const origin = 'https://example.github.io';
    expect(buildPageMeta({ pathname: '/projects/a/b', base, origin })).toMatchObject({
      url: 'https://example.github.io/Base/projects/a/b/',
      image: 'https://example.github.io/Base/home_icon.jpg',
    });
    expect(buildPageMeta({ pathname: '/', base, origin }).url).toBe(
      'https://example.github.io/Base/',
    );
  });

  it('網址本來就有結尾斜線時不重複', () => {
    const origin = 'https://example.github.io';
    expect(buildPageMeta({ pathname: '/projects/', base, origin }).url).toBe(
      'https://example.github.io/Base/projects/',
    );
  });
});
