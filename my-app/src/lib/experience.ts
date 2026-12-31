import type { Experience } from '../types';

const toIndex = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

/** 各段工作的月數加總。已結束的含頭尾兩個月，進行中的算到上個月；學歷不計入 */
export function workMonths(items: Experience[], now: Date): number {
  const current = now.getFullYear() * 12 + now.getMonth();
  return items
    .filter((item) => item.kind === 'work')
    .reduce((sum, item) => {
      const end = item.end ? toIndex(item.end) + 1 : current;
      return sum + Math.max(0, end - toIndex(item.start));
    }, 0);
}

export function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} 個月`;
  return rest === 0 ? `${years} 年` : `${years} 年 ${rest} 個月`;
}

const slash = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return `${y}/${m}`;
};

export function formatPeriod(item: Experience): string {
  return `${slash(item.start)} – ${item.end ? slash(item.end) : '現在'}`;
}
