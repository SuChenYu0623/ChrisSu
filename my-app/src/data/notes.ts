import type { NoteCategory } from '../types';

export const noteCategories: NoteCategory[] = [
  {
    key: 'work',
    label: '案例',
    notes: [
      { slug: 'ai-applications', title: 'AI 應用' },
      { slug: 'data-engineering', title: '數據工程' },
      {
        slug: 'data-acquisition',
        title: '資料擷取與高防護網站',
        sidebarLabel: '資料擷取',
      },
      {
        slug: 'nba-fantasy-warehouse',
        title: 'NBA Fantasy 資料倉儲',
        sidebarLabel: 'NBA Fantasy',
      },
    ],
  },
  {
    key: 'cheatsheet',
    label: 'Cheatsheet',
    notes: [
      { slug: 'python-commands', title: 'Python 常用指令' },
      { slug: 'javascript-commands', title: 'JavaScript 常用指令' },
    ],
  },
];
