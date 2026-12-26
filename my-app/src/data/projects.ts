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
      {
        slug: 'due-diligence-ai',
        title: '企業盡調平台的名片辨識與報告',
        summary:
          '名片照片經角點校正、OCR 與 LLM 抽成欄位；風險判定與數字交給程式，LLM 只負責讀與寫。',
        tags: ['Python', 'FastAPI', 'ONNX', 'Gemini'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'agent-batch-verification',
        title: 'Agent 批次查證流程',
        summary:
          '給一批實體與查證題目，由 Claude Code skill 驅動瀏覽器逐題查證，每個欄位都能回到當時的原文。',
        tags: ['Claude Code', 'Python', 'pytest', 'PostgreSQL'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'crawler-exploration-skill',
        title: '探索網站並產出爬蟲的 skill',
        summary:
          '給一個網址，由便宜到貴探查所有可行的爬法並列表比較，等人核可後才量測速率、寫出爬蟲。',
        tags: ['Claude Code', 'Python', 'pytest'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'news-image-captioning',
        title: '新聞圖片描述模型',
        summary:
          '用自己收集的新聞圖片微調 BLIP：同一份測試集的 CIDEr 從 0.33 提高到 0.46，SPICE 沒有變。',
        tags: ['PyTorch', 'BLIP', 'Python'],
        source: 'personal',
        period: '2025',
        githubUrl: 'https://github.com/SuChenYu0623/VLM',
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
      {
        slug: 'due-diligence-data-pipeline',
        title: '企業盡調資料管線',
        summary:
          '把二十多個公開資料來源整理進同一個 PostgreSQL：以統一編號關聯、保守回填，分層只做到必要的程度。',
        tags: ['PostgreSQL', 'SQL', 'Python'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'creator-account-linking',
        title: 'KOL 跨平台帳號關聯與每日指標',
        summary: '用確定性規則把上百萬個社群頻道收斂成創作者主檔並記錄粉絲時序；每日指標為協作。',
        tags: ['Python', 'Elasticsearch', 'PostgreSQL', 'Redis'],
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
        tags: ['Python', 'Scrapy', 'Patchright'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'council-records-and-audio',
        title: '議會議事錄與會議音訊收錄',
        summary:
          '收錄兩個議會的會議紀錄與音訊；寫入不可逆，無法確認就當失敗，並以法定公開期限訂出對帳規範。',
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
      {
        slug: 'map-reviews-and-ratings',
        title: '地圖評論收錄與星等月報',
        summary:
          'Google Maps 商家評論的每日收錄與門市星等月報：一輪兩萬多個地點，從十小時跑不完修到約七十分鐘。',
        tags: ['Python', 'asyncio', 'Redis', 'RabbitMQ'],
        source: 'company',
        period: '2026',
      },
      {
        slug: 'public-records-crawlers',
        title: '企業與政府公開資料爬蟲群',
        summary:
          '公司登記、財報、裁罰、新聞稿與法規的一組爬蟲；每個來源都要有能和官網對得上的筆數。',
        tags: ['Python', 'PostgreSQL', 'Airflow', 'Docker'],
        source: 'company',
        period: '2026',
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
