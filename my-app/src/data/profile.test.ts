import { describe, expect, test } from 'vitest';
import { profile } from './profile';

describe('個人資料', () => {
  test('定位', () => {
    expect(profile.tagline).toBe('AI 應用 / 數據工程（ETL + Data Mart）');
  });
  test('不含出生日期', () => {
    expect('birthday' in profile).toBe(false);
    expect(JSON.stringify(profile)).not.toMatch(/\d{4}\/\d{2}\/\d{2}/);
  });
  test('Skills 八組依序，每組最多 7 項', () => {
    expect(profile.skillGroups.map((g) => g.label)).toEqual([
      'AI / LLM',
      'Data Engineering',
      'Database & Search',
      'Backend',
      'Cloud & DevOps',
      'Data Acquisition',
      'Frontend',
      'Workflow',
    ]);
    expect(profile.skillGroups.filter((g) => g.items.length > 7)).toEqual([]);
  });
  test('經歷四筆，新到舊', () => {
    expect(profile.experience.map((e) => e.period)).toEqual([
      '2025/9 – 現在',
      '2022/7 – 2025/8',
      '2021/9 – 2025/7',
      '2016/9 – 2021/7',
    ]);
    expect(profile.experience.filter((e) => e.summary && [...e.summary].length > 60)).toEqual([]);
  });
});
