/**
 * 舊版用 `#/…` 當路徑。把這種 hash 轉成相對於子路徑的新路徑（帶結尾斜線）；不是舊路徑時回傳 null。
 * 這個函式會被轉成字串放進 <head> 的行內 script，所以不能引用外部的東西，寫法也刻意保守。
 */
export function legacyHashToPath(hash: string): string | null {
  if (hash.indexOf('#/') !== 0) return null;
  const rest = hash.slice(2);
  const queryAt = rest.indexOf('?');
  const query = queryAt === -1 ? '' : rest.slice(queryAt);
  let path = (queryAt === -1 ? rest : rest.slice(0, queryAt)).replace(/^\/+|\/+$/g, '');
  // 舊首頁是 #/introduction，新首頁在站台根目錄
  if (path === 'introduction') path = '';
  return (path ? path + '/' : '') + query;
}
