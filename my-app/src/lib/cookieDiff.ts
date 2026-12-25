export type CookiePair = [key: string, value: string];

export type CookieDiffStatus = 'added' | 'removed' | 'modified';

export type CookieDiffRow = {
  key: string;
  before?: string;
  after?: string;
  status: CookieDiffStatus;
};

/** key 重複時以後出現的值為準，順序維持第一次出現的位置 */
export function parseCookies(input: string): CookiePair[] {
  const cookies = new Map<string, string>();
  for (const part of input.split(';')) {
    const item = part.trim();
    if (!item) continue;
    const idx = item.indexOf('=');
    if (idx === -1) {
      cookies.set(item, '');
    } else {
      cookies.set(item.slice(0, idx).trim(), item.slice(idx + 1).trim());
    }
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
