import JSON5 from 'json5';

/** 解析失敗或結果不是陣列時丟 Error，message 可直接顯示給使用者 */
export function parseArrayInput(input: string): unknown[] {
  const parsed: unknown = JSON5.parse(input);
  if (!Array.isArray(parsed)) throw new Error('輸入必須是陣列');
  return parsed;
}

const hasOwn = (item: unknown, key: string): item is Record<string, unknown> =>
  typeof item === 'object' && item !== null && Object.prototype.hasOwnProperty.call(item, key);

/** 先找字面相同的 key，找不到再把點號當成巢狀路徑 */
function readKey(item: unknown, key: string): { found: boolean; value?: unknown } {
  if (hasOwn(item, key)) return { found: true, value: item[key] };
  let current = item;
  for (const part of key.split('.')) {
    if (!hasOwn(current, part)) return { found: false };
    current = current[part];
  }
  return { found: true, value: current };
}

/** 比對用的字串：物件的 key 排序後再輸出，NaN 與 Infinity 不會像 JSON 那樣變成 null */
function canonical(value: unknown): string {
  if (typeof value === 'number' && !Number.isFinite(value)) return `#${value}`;
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    const fields = Object.keys(record)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(record[k])}`);
    return `{${fields.join(',')}}`;
  }
  return JSON.stringify(value) ?? 'undefined';
}

/** 指定 key 時，沒有該 key 的項目數；沒有指定則為 0 */
export function countWithoutKey(items: unknown[], key?: string): number {
  if (!key) return 0;
  return items.filter((item) => !readKey(item, key).found).length;
}

/**
 * 第一次出現的歸 unique，之後再出現的歸 repeated；以內容比對，物件的 key 順序不影響。
 * 指定 key 時（可用點號指定巢狀欄位），沒有該 key 的項目不參與比對、歸到 unique；
 * 沒有任何項目有該 key 則丟 Error（多半是 key 打錯）。
 */
export function splitDuplicates(
  items: unknown[],
  key?: string,
): { repeated: unknown[]; unique: unknown[] } {
  if (key && items.length > 0 && countWithoutKey(items, key) === items.length) {
    throw new Error(`沒有任何項目有「${key}」這個 key`);
  }
  const seen = new Set<string>();
  const repeated: unknown[] = [];
  const unique: unknown[] = [];
  for (const item of items) {
    const target = key ? readKey(item, key) : { found: true, value: item };
    if (!target.found) {
      unique.push(item);
      continue;
    }
    const id = canonical(target.value);
    if (seen.has(id)) {
      repeated.push(item);
    } else {
      seen.add(id);
      unique.push(item);
    }
  }
  return { repeated, unique };
}
