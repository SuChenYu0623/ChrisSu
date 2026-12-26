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
      {
        slug: 'ingestion-monitoring',
        title: '收錄監控與資料品質驗測',
        summary:
          '每小時檢查各來源有沒有寫入的監控與 dashboard，加上收錄延遲與關鍵字涵蓋率的量測工具。',
        tags: ['Python', 'Elasticsearch', 'FastAPI', 'Airflow'],
        source: 'company',
        period: '2026',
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
      {
        slug: 'search-ads-and-seo-monitoring',
        title: '搜尋廣告與 SEO 監測',
        summary:
          '每小時監測品牌關鍵字的廣告版位與自然排名，把「0 則廣告」分成沒投放、版位留空與被擋。',
        tags: ['Python', 'Scrapy', 'Patchright', 'curl_cffi'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'council-records-and-audio',
        title: '議會議事錄與會議音訊收錄',
        summary:
          '收錄兩個議會的會議紀錄與音訊；寫入不可逆，無法確認就當失敗，並以法定公開期限判斷是否收齊。',
        tags: ['Python', 'ffmpeg', 'Docker', 'cron'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'teacher-recruitment-brochures',
        title: '教師甄選簡章爬蟲',
        summary: '每天抓取教師選聘網的簡章附件並判讀成可篩選的 CSV；判讀不出來就留空並標記，不猜。',
        tags: ['Python', 'requests', 'pytest', 'launchd'],
        source: 'personal',
        period: '2026',
        githubUrl: 'https://github.com/SuChenYu0623/crawl-personnel',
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
