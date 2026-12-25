import { describe, expect, it } from 'vitest';
import { parseArrayInput, splitDuplicates } from './findDuplicates';

describe('parseArrayInput', () => {
  it('接受標準 JSON', () => {
    expect(parseArrayInput('[1, 2, "a"]')).toEqual([1, 2, 'a']);
  });
  it('接受無引號 key、單引號字串、值含 https://、尾逗號', () => {
    expect(parseArrayInput("[{id:1,url:'https://a.com/x'},]")).toEqual([
      { id: 1, url: 'https://a.com/x' },
    ]);
  });
  it('無法解析時丟錯', () => {
    expect(() => parseArrayInput('not json')).toThrow();
  });
  it('不是陣列時丟「輸入必須是陣列」', () => {
    expect(() => parseArrayInput('{a:1}')).toThrow('輸入必須是陣列');
  });
});

describe('splitDuplicates', () => {
  it('第一次出現的歸 unique，之後再出現的歸 repeated', () => {
    expect(splitDuplicates([1, 2, 2, 3, 3, 3])).toEqual({
      repeated: [2, 3, 3],
      unique: [1, 2, 3],
    });
  });
  it('指定 key 時依該欄位比對', () => {
    const items = [
      { id: 1, url: 'https://a.com/x' },
      { id: 1, url: 'b' },
      { id: 2, url: 'c' },
    ];
    expect(splitDuplicates(items, 'id')).toEqual({
      repeated: [items[1]],
      unique: [items[0], items[2]],
    });
  });
  it('不指定 key 時，內容相同的物件視為重複', () => {
    expect(splitDuplicates([{ a: 1 }, { a: 1 }]).repeated).toEqual([{ a: 1 }]);
  });
  it('不同型別但字面相近的值不算重複', () => {
    expect(splitDuplicates([1, '1']).repeated).toEqual([]);
  });
  it('指定 key 時，沒有該 key 的項目（含 null、非物件）不參與比對，歸到 unique', () => {
    const items = [null, 5, { x: 1 }, { id: 1 }, { id: 1 }];
    expect(splitDuplicates(items, 'id')).toEqual({
      repeated: [{ id: 1 }],
      unique: [null, 5, { x: 1 }, { id: 1 }],
    });
  });
  it('指定的 key 沒有任何項目擁有時丟錯，避免打錯 key 得到誤導結果', () => {
    expect(() => splitDuplicates([{ id: 1 }, { id: 2 }], 'idd')).toThrow(
      '沒有任何項目有「idd」這個 key',
    );
  });
  it('原型上的屬性不算項目的 key', () => {
    expect(() => splitDuplicates([{ id: 1 }], 'toString')).toThrow();
  });
  it('key 為空字串等同不指定', () => {
    expect(splitDuplicates([1, 1], '')).toEqual({ repeated: [1], unique: [1] });
  });
});
