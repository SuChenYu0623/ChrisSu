import { describe, expect, test } from 'vitest';
import { noteCategories } from './notes';
import { earlyProjects, profile, projects } from './profile';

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

describe('Projects', () => {
  const notePaths = noteCategories.flatMap((c) => c.notes.map((n) => `/notes/${c.key}/${n.slug}`));
  test('五張新卡片依序', () => {
    expect(projects.map((p) => p.title)).toEqual([
      'AI 應用',
      '數據工程',
      '資料擷取',
      'NBA Fantasy 資料倉儲',
      '這個網站',
    ]);
  });
  test('站內連結都指向存在的文章', () => {
    expect(projects.map((p) => p.notePath)).toEqual([
      '/notes/work/ai-applications',
      '/notes/work/data-engineering',
      '/notes/work/data-acquisition',
      '/notes/work/nba-fantasy-warehouse',
      undefined,
    ]);
    expect(projects.filter((p) => p.notePath && !notePaths.includes(p.notePath))).toEqual([]);
  });
  test('每張卡片至少有一個連結', () => {
    expect([...projects, ...earlyProjects].filter((p) => !p.notePath && !p.githubUrl)).toEqual([]);
  });
  test('新卡片符合格式規範的字數上限', () => {
    expect(
      projects.filter(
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
