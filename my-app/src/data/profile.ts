import type { Profile, Project } from '../types';
import BG_IMG from '../images/BG.jpg';

export const profile: Profile = {
  cnName: '蘇禎佑',
  enName: 'Chris Su',
  tagline: 'AI 應用 / 數據工程（ETL + Data Mart）',
  description:
    '4 年 5 個月的後端與資料擷取經驗。做產品以需求為主體，適合的情境才導入 LLM；長期以 Claude Code 協作開發，並建立無人值守的 Agentic 流程。擅長把格式各異的資料源整理成可溯源、可重跑的資料管線，從資料建模、排程回補到對外查詢一手完成。',
  school: 'National Kaohsiung University of Science and Technology (EE)',
  company: '大數據股份有限公司',
  experienceLength: '4 年 5 個月',
  certification: 'Claude Certified Architect – Foundations（2026/11）',
  experience: [
    {
      period: '2025/9 – 現在',
      org: '大數據股份有限公司',
      role: '資深軟體工程師',
      summary:
        '一人完成企業盡調平台的全端開發，負責金融業 PoC 的 LLM 告警與素材生成，並自建 46 個資料源的收錄。',
    },
    {
      period: '2022/7 – 2025/8',
      org: 'BigGo（樂方股份有限公司）',
      role: 'Crawler Engineer',
      summary: '電商數據收錄：以 Chrome Extension 與原生 JavaScript 維運約 600～700 個電商網站。',
    },
    {
      period: '2021/9 – 2025/7',
      org: '國立高雄科技大學',
      role: '電機工程系 碩士',
    },
    {
      period: '2016/9 – 2021/7',
      org: '國立高雄應用科技大學',
      role: '電機工程系 學士',
      summary:
        '以 React、React Native 開發多個網頁與 App；區塊鏈藝術品交易平台專題獲系上競賽佳作。',
    },
  ],
  skillGroups: [
    {
      label: 'AI / LLM',
      items: [
        'Claude Code（skill / plugin / subagent）',
        'Agentic 流程設計',
        'Gemini API',
        '結構化輸出（Pydantic）',
        '生成品質控管',
        'YOLO / Cloud Vision OCR',
      ],
    },
    {
      label: 'Data Engineering',
      items: [
        '資料建模與去重鍵',
        '原始 / 整理分層',
        'dbt',
        'Airflow',
        'Cloud Run Job + Cloud Scheduler',
        '跨資料庫回補與同步',
        '資料品質監控',
      ],
    },
    {
      label: 'Database & Search',
      items: [
        'PostgreSQL（含 TimescaleDB）',
        'MSSQL',
        'MySQL',
        'Elasticsearch',
        'Redis',
        'RabbitMQ',
      ],
    },
    {
      label: 'Backend',
      items: ['Python', 'FastAPI', 'Pydantic', 'SQLAlchemy 2.0（async）', 'Alembic', 'Pytest'],
    },
    {
      label: 'Cloud & DevOps',
      items: [
        'GCP Cloud Run',
        'Cloud SQL',
        'Cloud Storage',
        'Docker / Docker Compose',
        'GitHub Actions',
        'GitLab CI',
      ],
    },
    {
      label: 'Data Acquisition',
      items: [
        'curl-cffi / httpx / Scrapy',
        'Playwright / Patchright',
        'Chrome DevTools Protocol',
        'Chrome Extension（MV3）',
        '簽章逆向',
        '排程與併發控制',
      ],
    },
    {
      label: 'Frontend',
      items: ['React', 'TypeScript', 'Vite', 'Next.js', 'React Native'],
    },
    {
      label: 'Workflow',
      items: ['Spec-driven development with Claude Code'],
    },
  ],
  avatarSrc: BG_IMG,
  githubUrl: 'https://github.com/SuChenYu0623',
};

export const projects: Project[] = [
  {
    title: 'AI 應用',
    description: 'LLM 事件告警、合規素材生成，以及用 Claude Code 建立的無人值守查證流程。',
    tags: ['LLM', 'Agentic', 'Claude Code'],
    notePath: '/notes/work/ai-applications',
  },
  {
    title: '數據工程',
    description: '把 36 個格式各異的政府資料源整理成可溯源、可重跑的資料管線，從建模、回補到對外查詢。',
    tags: ['ETL', 'PostgreSQL', 'Elasticsearch'],
    notePath: '/notes/work/data-engineering',
  },
  {
    title: '資料擷取',
    description:
      '從 600～700 個電商站的 Chrome Extension 收錄，到高防護平台的分層擷取、排程併發與穩定性。',
    tags: ['Crawler', 'Chrome Extension', 'Playwright'],
    notePath: '/notes/work/data-acquisition',
  },
  {
    title: 'NBA Fantasy 資料倉儲',
    description:
      '個人專案。raw、staging、mart 三層的 PostgreSQL 資料倉儲，以 dbt 建模、每日排程更新。',
    tags: ['dbt', 'PostgreSQL', 'Python'],
    notePath: '/notes/work/nba-fantasy-warehouse',
    githubUrl: 'https://github.com/SuChenYu0623/nba-fantasy-analysis',
  },
  {
    title: '這個網站',
    description: '以 spec 驅動流程與 Claude Code 開發，設計文件與計畫都在 repo 裡。',
    tags: ['React', 'TypeScript', 'Vite'],
    githubUrl: 'https://github.com/SuChenYu0623/ChrisSu',
  },
];

export const earlyProjects: Project[] = [
  {
    title: 'SocialMedia',
    description: '社群媒體前端 demo，含貼文、留言、追蹤功能。',
    tags: ['React', 'Web'],
    githubUrl: 'https://github.com/SuChenYu0623/SocialMedia',
    liveUrl: 'https://suchenyu0623.github.io/SocialMedia/',
  },
  {
    title: 'Game',
    description: '一個瀏覽器小遊戲。',
    tags: ['React', 'Web'],
    githubUrl: 'https://github.com/SuChenYu0623/Game',
    liveUrl: 'https://suchenyu0623.github.io/Game/',
  },
  {
    title: 'RandomSelectMealApp',
    description: '隨機選擇午餐的 React Native App。',
    tags: ['React Native', 'App'],
    githubUrl: 'https://github.com/SuChenYu0623/RandomSelectMealApp',
  },
  {
    title: 'ReactNative_game_app',
    description: 'React Native 寫的小遊戲。',
    tags: ['React Native', 'App'],
    githubUrl: 'https://github.com/SuChenYu0623/ReactNative_game_app',
  },
  {
    title: 'CrawlerData',
    description: '網路爬蟲腳本集合，含多種網站的資料擷取範例。',
    tags: ['JavaScript', 'Crawler'],
    githubUrl: 'https://github.com/SuChenYu0623/CrawlerData',
  },
];
