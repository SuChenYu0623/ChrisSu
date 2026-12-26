export type CookiePair = [key: string, value: string];

export type CookieDiffStatus = 'added' | 'removed' | 'modified';

export type CookieDiffRow = {
  key: string;
  before?: string;
  after?: string;
  status: CookieDiffStatus;
};

/**
 * 接受三種貼上的格式：分號分隔、每行一筆、DevTools 表格（Tab 分隔，取前兩欄）；
 * 開頭的 `Cookie:` 標頭名稱會去掉。
 * key 重複時以後出現的值為準，順序維持第一次出現的位置；沒有 key 的項目略過。
 */
export function parseCookies(input: string): CookiePair[] {
  const cookies = new Map<string, string>();
  for (const part of input.replace(/^\s*cookie:/i, '').split(/[;\n]/)) {
    const item = part.trim();
    if (!item) continue;
    const sep = item.includes('\t') ? '\t' : '=';
    const idx = item.indexOf(sep);
    const key = (idx === -1 ? item : item.slice(0, idx)).trim();
    if (!key) continue;
    const rest = idx === -1 ? '' : item.slice(idx + 1);
    cookies.set(key, (sep === '\t' ? rest.split('\t')[0] : rest).trim());
  }
  return [...cookies];
}

export function diffCookies(before: CookiePair[], after: CookiePair[]): CookieDiffRow[] {
  const beforeMap = new Map(before);
  const afterMap = new Map(after);
  const rows: CookieDiffRow[] = [];
  for (const [key, value] of before) {
    const next = afterMap.get(key);
    if (next === undefined) {
      rows.push({ key, before: value, status: 'removed' });
    } else if (next !== value) {
      rows.push({ key, before: value, after: next, status: 'modified' });
    }
  }
  for (const [key, value] of after) {
    if (!beforeMap.has(key)) rows.push({ key, after: value, status: 'added' });
  }
  return rows;
}
