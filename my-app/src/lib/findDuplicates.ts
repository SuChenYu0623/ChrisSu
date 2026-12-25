import JSON5 from 'json5';

/** 解析失敗或結果不是陣列時丟 Error，message 可直接顯示給使用者 */
export function parseArrayInput(input: string): unknown[] {
  const parsed: unknown = JSON5.parse(input);
  if (!Array.isArray(parsed)) throw new Error('輸入必須是陣列');
  return parsed;
}

/** 第一次出現的歸 unique，之後再出現的歸 repeated；以內容（JSON 字串）比對 */
export function splitDuplicates(
  items: unknown[],
  key?: string,
): { repeated: unknown[]; unique: unknown[] } {
  const seen = new Set<string | undefined>();
  const repeated: unknown[] = [];
  const unique: unknown[] = [];
  for (const item of items) {
    const target = key
      ? typeof item === 'object' && item !== null
        ? (item as Record<string, unknown>)[key]
        : undefined
      : item;
    const id = JSON.stringify(target);
    if (seen.has(id)) {
      repeated.push(item);
    } else {
      seen.add(id);
      unique.push(item);
    }
  }
  return { repeated, unique };
}
