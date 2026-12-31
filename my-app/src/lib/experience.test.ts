import { describe, expect, it } from 'vitest';
import { formatDuration, formatPeriod, workMonths } from './experience';
import type { Experience } from '../types';

const item = (kind: Experience['kind'], start: string, end?: string): Experience => ({
  kind,
  start,
  end,
  org: 'x',
  role: 'y',
});
const at = (ym: string) => new Date(`${ym}-15T12:00:00`);

describe('workMonths', () => {
  const two = [item('work', '2025-09'), item('work', '2022-07', '2025-08')];

  it('加總各段工作，進行中的算到上個月', () => {
    expect(workMonths(two, at('2026-12'))).toBe(53);
  });

  it('過了一個月就多一個月', () => {
    expect(workMonths(two, at('2027-01'))).toBe(54);
  });

  it('已結束的那段含頭尾兩個月', () => {
    expect(workMonths([item('work', '2022-07', '2022-07')], at('2026-12'))).toBe(1);
  });

  it('空檔不計入', () => {
    const gap = [item('work', '2024-01', '2024-06'), item('work', '2025-01', '2025-06')];
    expect(workMonths(gap, at('2026-12'))).toBe(12);
  });

  it('學歷不計入', () => {
    expect(workMonths([item('education', '2016-09', '2021-07')], at('2026-12'))).toBe(0);
  });

  it('這個月才開始的工作算 0 個月', () => {
    expect(workMonths([item('work', '2026-12')], at('2026-12'))).toBe(0);
  });
});

describe('formatDuration', () => {
  it.each([
    [53, '4 年 5 個月'],
    [48, '4 年'],
    [12, '1 年'],
    [5, '5 個月'],
    [0, '0 個月'],
  ])('%i 個月 → %s', (months, text) => {
    expect(formatDuration(months)).toBe(text);
  });
});

describe('formatPeriod', () => {
  it('已結束的寫出起訖年月，月份不補零', () => {
    expect(formatPeriod(item('work', '2022-07', '2025-08'))).toBe('2022/7 – 2025/8');
  });

  it('進行中的寫「現在」', () => {
    expect(formatPeriod(item('work', '2025-09'))).toBe('2025/9 – 現在');
  });
});
