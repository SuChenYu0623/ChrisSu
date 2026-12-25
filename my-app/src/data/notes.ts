import type { NoteCategory } from '../types';

export const noteCategories: NoteCategory[] = [
  {
    key: 'work',
    label: '案例',
    notes: [{ slug: 'ai-applications', title: 'AI 應用' }],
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
