import { describe, expect, it } from 'vitest';
import { diffCookies, parseCookies } from './cookieDiff';

describe('parseCookies', () => {
  it('分號後有沒有空白都能切分', () => {
    expect(parseCookies('a=1; b=2;c=3')).toEqual([
      ['a', '1'],
      ['b', '2'],
      ['c', '3'],
    ]);
  });
  it('值裡的 = 只切第一個', () => {
    expect(parseCookies('tok=x=y')).toEqual([['tok', 'x=y']]);
  });
  it('忽略空項目、前後空白與換行、結尾分號', () => {
    expect(parseCookies('  a=1;\n b=2; ;')).toEqual([
      ['a', '1'],
      ['b', '2'],
    ]);
  });
  it('沒有 = 的項目當成值為空字串的 key', () => {
    expect(parseCookies('flag; a=1')).toEqual([
      ['flag', ''],
      ['a', '1'],
    ]);
  });
  it('key 重複時以後出現的為準，位置維持第一次出現處', () => {
    expect(parseCookies('a=1; b=2; a=9')).toEqual([
      ['a', '9'],
      ['b', '2'],
    ]);
  });
  it('空字串回傳空陣列', () => {
    expect(parseCookies('   ')).toEqual([]);
  });
});

describe('diffCookies', () => {
  it('回報修改、消失、新增，相同的不列', () => {
    const before = parseCookies('a=1; b=2;c=3; tok=x=y');
    const after = parseCookies('a=1; b=9; d=4; tok=x=y');
    expect(diffCookies(before, after)).toEqual([
      { key: 'b', before: '2', after: '9', status: 'modified' },
      { key: 'c', before: '3', status: 'removed' },
      { key: 'd', after: '4', status: 'added' },
    ]);
  });
  it('完全相同回傳空陣列', () => {
    expect(diffCookies(parseCookies('a=1'), parseCookies('a=1'))).toEqual([]);
  });
});
