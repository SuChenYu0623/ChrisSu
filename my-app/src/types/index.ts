export type SkillGroup = {
  label: string;
  items: string[];
};

export type Experience = {
  kind: 'work' | 'education';
  /** 起始年月，格式 YYYY-MM */
  start: string;
  /** 結束年月，格式 YYYY-MM；進行中的不寫 */
  end?: string;
  org: string;
  role: string;
  summary?: string;
};

export type Profile = {
  cnName: string;
  enName: string;
  tagline: string;
  description: string;
  school: string;
  company: string;
  certification: string;
  experience: Experience[];
  skillGroups: SkillGroup[];
  avatarSrc: string;
  githubUrl: string;
};

export type Project = {
  title: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
};

export type ProjectSource = 'company' | 'personal';

export type ProjectEntry = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  source: ProjectSource;
  period: string;
  githubUrl?: string;
};

export type ProjectCategory = {
  key: string;
  label: string;
  description: string;
  tags: string[];
  /** 過渡期：該大類的舊總覽筆記，專案頁寫完後移除 */
  overviewNotePath?: string;
  projects: ProjectEntry[];
};

export type NoteEntry = {
  slug: string;
  title: string;
  sidebarLabel?: string;
};

export type NoteCategory = {
  key: string;
  label: string;
  notes: NoteEntry[];
};

export type Photo = {
  src: string;
  /** 縮圖，用在格狀頁、封面與 Lightbox 底部那排 */
  thumb: string;
  /** 格狀頁用的多種寬度縮圖清單，格式同 img 的 srcset */
  thumbSrcSet: string;
  alt: string;
  width: number;
  height: number;
};

export type Album = {
  id: string;
  title: string;
  description?: string;
  date?: string;
  photos: Photo[];
};

export type NavItem = {
  label: string;
  path: string;
};
