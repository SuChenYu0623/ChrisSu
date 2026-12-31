import { describe, expect, test } from 'vitest';
import { formatPeriod } from '../lib/experience';
import { earlyProjects, otherProjects, profile } from './profile';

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
    expect(profile.experience.map(formatPeriod)).toEqual([
      '2025/9 – 現在',
      '2022/7 – 2025/8',
      '2021/9 – 2025/7',
      '2016/9 – 2021/7',
    ]);
    expect(profile.experience.filter((e) => e.summary && [...e.summary].length > 60)).toEqual([]);
  });
});

describe('Projects', () => {
  test('首頁只剩「這個網站」與早期作品，大類卡片來自專案索引', () => {
    expect(otherProjects.map((p) => p.title)).toEqual(['這個網站']);
    expect([...otherProjects, ...earlyProjects].filter((p) => !p.githubUrl)).toEqual([]);
  });
  test('卡片符合格式規範的字數上限', () => {
    expect(
      otherProjects.filter(
        (p) => [...p.title].length > 20 || [...p.description].length > 60 || p.tags.length > 3,
      ),
    ).toEqual([]);
  });
  test('早期作品五張照舊', () => {
    expect(earlyProjects.map((p) => p.title)).toEqual([
      'SocialMedia',
      'Game',
      'RandomSelectMealApp',
      'ReactNative_game_app',
      'CrawlerData',
    ]);
  });
});
