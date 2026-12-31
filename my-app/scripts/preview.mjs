// 用 GitHub Pages 的規則在本機提供 build/client：
// 掛在子路徑下、目錄網址沒有結尾斜線時 301、找不到檔案時回 404.html（狀態碼 404）。
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const ROOT = join(import.meta.dirname, '..', 'build', 'client');
const BASE = process.env.PREVIEW_BASE ?? '/ChrisSu/';
const PORT = Number(process.env.PORT ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

const send = (res, status, file) => {
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
};

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = decodeURIComponent(url.pathname);
  if (path === BASE.slice(0, -1)) {
    res.writeHead(301, { location: BASE + url.search }).end();
    return;
  }
  if (!path.startsWith(BASE)) {
    res.writeHead(404).end('Not Found');
    return;
  }
  const file = join(ROOT, normalize(path.slice(BASE.length)));
  if (!file.startsWith(ROOT)) {
    res.writeHead(400).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) res.writeHead(301, { location: `${path}/${url.search}` }).end();
    else if (existsSync(join(file, 'index.html'))) send(res, 200, join(file, 'index.html'));
    else send(res, 404, join(ROOT, '404.html'));
    return;
  }
  if (existsSync(file)) send(res, 200, file);
  else send(res, 404, join(ROOT, '404.html'));
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BASE}`));
