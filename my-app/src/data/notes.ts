import type { NoteCategory, NoteEntry } from '../types';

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

export function findNote(
  categoryKey: string | undefined,
  slug: string | undefined,
): { category: NoteCategory; note: NoteEntry } | undefined {
  const category = noteCategories.find((c) => c.key === categoryKey);
  const note = category?.notes.find((n) => n.slug === slug);
  return category && note ? { category, note } : undefined;
}
