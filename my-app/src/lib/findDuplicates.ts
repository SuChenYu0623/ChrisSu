import JSON5 from 'json5';

/** 解析失敗或結果不是陣列時丟 Error，message 可直接顯示給使用者 */
export function parseArrayInput(input: string): unknown[] {
  const parsed: unknown = JSON5.parse(input);
  if (!Array.isArray(parsed)) throw new Error('輸入必須是陣列');
  return parsed;
}

const hasKey = (item: unknown, key: string): item is Record<string, unknown> =>
  typeof item === 'object' && item !== null && Object.prototype.hasOwnProperty.call(item, key);

/**
 * 第一次出現的歸 unique，之後再出現的歸 repeated；以內容（JSON 字串）比對。
 * 指定 key 時，沒有該 key 的項目不參與比對、歸到 unique；
 * 沒有任何項目有該 key 則丟 Error（多半是 key 打錯）。
 */
export function splitDuplicates(
  items: unknown[],
  key?: string,
): { repeated: unknown[]; unique: unknown[] } {
  if (key && items.length > 0 && !items.some((item) => hasKey(item, key))) {
    throw new Error(`沒有任何項目有「${key}」這個 key`);
  }
  const seen = new Set<string | undefined>();
  const repeated: unknown[] = [];
  const unique: unknown[] = [];
  for (const item of items) {
    if (key && !hasKey(item, key)) {
      unique.push(item);
      continue;
    }
    const id = JSON.stringify(key ? (item as Record<string, unknown>)[key] : item);
    if (seen.has(id)) {
      repeated.push(item);
    } else {
      seen.add(id);
      unique.push(item);
    }
  }
  return { repeated, unique };
}
