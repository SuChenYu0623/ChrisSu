import {
  appendFileSync,
  cpSync,
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

type Options = {
  /** react-router build 的 client 輸出目錄 */
  clientDir: string;
  /** 部署的子路徑，例如 `/ChrisSu/` */
  base: string;
  /** 應該被預先渲染的所有路徑 */
  paths: string[];
  /** 路徑對應到該頁 HTML 一定要有的文字，用來確認內文真的有渲染進去 */
  expectedText: Record<string, string>;
  /** 正式站的網域；沒給就不產生 sitemap */
  origin?: string;
};

/**
 * 把 react-router build 的輸出整理成可以直接放上 GitHub Pages 的樣子。
 * build 會把預先渲染的檔案放在 `<clientDir>/<子路徑>/`、SPA fallback 放在 `<clientDir>/index.html`，
 * 但 GitHub Pages 是把 clientDir 整個掛在子路徑底下。
 */
export function postbuild({ clientDir, base, paths, expectedText, origin }: Options): void {
  const prerendered = join(clientDir, base);

  // 1. fallback 先讓位，否則會被首頁的 index.html 蓋掉
  renameSync(join(clientDir, 'index.html'), join(clientDir, '404.html'));
  cpSync(prerendered, clientDir, { recursive: true });
  rmSync(prerendered, { recursive: true });

  // 2. 每一頁都要有產出，漏掉就讓 build 失敗
  const problems: string[] = [];
  for (const path of paths) {
    const file = join(clientDir, path, 'index.html');
    if (!existsSync(file)) {
      problems.push(`${path}：沒有預先渲染`);
      continue;
    }
    const text = expectedText[path];
    if (text && !readFileSync(file, 'utf8').includes(text)) {
      problems.push(`${path}：HTML 裡找不到「${text}」`);
    }
  }
  if (problems.length > 0) {
    throw new Error(`預先渲染的結果不完整：\n${problems.join('\n')}`);
  }

  // 3. sitemap 需要完整網址
  if (!origin) {
    console.warn('沒有設定 VITE_SITE_ORIGIN：不產生 sitemap.xml，也不輸出絕對網址。');
    return;
  }
  const site = origin + base;
  const urls = paths.map((path) => site + (path === '/' ? '' : `${path.slice(1)}/`));
  writeFileSync(
    join(clientDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url><loc>${url}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  appendFileSync(join(clientDir, 'robots.txt'), `Sitemap: ${site}sitemap.xml\n`);
}
