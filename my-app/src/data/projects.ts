import type { ProjectCategory, ProjectEntry, ProjectSource } from '../types';

export const sourceLabel: Record<ProjectSource, string> = {
  company: '公司專案',
  personal: '個人專案',
};

// 陣列順序就是顯示順序。內文在 pages/ProjectsPage/projects/<大類>/<slug>.md，
// 兩邊不一致時 projects.test.ts 會失敗。
export const projectCategories: ProjectCategory[] = [
  {
    key: 'ai-applications',
    label: 'AI 應用',
    description: 'LLM 事件告警、合規素材生成，以及用 Claude Code 建立的無人值守查證流程。',
    tags: ['LLM', 'Agentic', 'Claude Code'],
    overviewNotePath: '/notes/work/ai-applications',
    projects: [
      {
        slug: 'sentiment-alert-and-content',
        title: '金融業輿情告警與合規素材生成',
        summary:
          '每小時輿情告警與置入素材生成：LLM 負責判讀與聚類，規則、寄送與放行維持確定性與人工把關。',
        tags: ['LLM', 'Gemini', 'FastAPI', 'Cloud Run'],
        source: 'company',
        period: '2026',
      },
    ],
  },
  {
    key: 'data-engineering',
    label: '數據工程',
    description:
      '把 36 個格式各異的政府資料源整理成可溯源、可重跑的資料管線，從建模、回補到對外查詢。',
    tags: ['ETL', 'PostgreSQL', 'Elasticsearch'],
    overviewNotePath: '/notes/work/data-engineering',
    projects: [
      {
        slug: 'nba-fantasy-warehouse',
        title: 'NBA Fantasy 資料倉儲',
        summary:
          'raw、staging、mart 三層的 PostgreSQL 資料倉儲，以 dbt 建模，一個指令每日更新並備份。',
        tags: ['dbt', 'PostgreSQL', 'Python', 'Docker'],
        source: 'personal',
        period: '2026',
        githubUrl: 'https://github.com/SuChenYu0623/nba-fantasy-analysis',
      },
    ],
  },
  {
    key: 'data-acquisition',
    label: '資料擷取',
    description:
      '從 600～700 個電商站的 Chrome Extension 收錄，到高防護平台的分層擷取、排程併發與穩定性。',
    tags: ['Crawler', 'Chrome Extension', 'Playwright'],
    overviewNotePath: '/notes/work/data-acquisition',
    projects: [
      {
        slug: 'short-video-platform',
        title: '短影音平台收錄系統',
        summary:
          'TikTok 影片、留言、頻道與搜尋的收錄系統：佇列 worker 加瀏覽器池，失敗可分類、可統計、可重放。',
        tags: ['Python', 'Playwright', 'Redis', 'FastAPI'],
        source: 'company',
        period: '2025–2026',
      },
    ],
  },
];

export function findCategory(key: string | undefined): ProjectCategory | undefined {
  return projectCategories.find((c) => c.key === key);
}

export function findProject(
  key: string | undefined,
  slug: string | undefined,
): { category: ProjectCategory; project: ProjectEntry } | undefined {
  const category = findCategory(key);
  const project = category?.projects.find((p) => p.slug === slug);
  return category && project ? { category, project } : undefined;
}

export function projectPath(key: string, slug?: string): string {
  return slug ? `/projects/${key}/${slug}` : `/projects/${key}`;
}
