import { albumIds } from '../data/albumIds';
import { noteCategories } from '../data/notes';
import { projectCategories } from '../data/projects';
import { tools } from '../data/tools';

/** 全站所有頁面的路徑（不含子路徑、不含結尾斜線）。預先渲染與 sitemap 都用這份清單 */
export function allPaths(): string[] {
  return [
    '/',
    '/projects',
    ...projectCategories.flatMap((cat) => [
      `/projects/${cat.key}`,
      ...cat.projects.map((p) => `/projects/${cat.key}/${p.slug}`),
    ]),
    '/notes',
    ...noteCategories.flatMap((cat) => [
      `/notes/${cat.key}`,
      ...cat.notes.map((n) => `/notes/${cat.key}/${n.slug}`),
    ]),
    '/tools',
    ...tools.map((t) => `/tools/${t.slug}`),
    '/photos',
    ...albumIds.map((id) => `/photos/${id}`),
  ];
}

/** 專案頁與筆記頁的路徑對應到標題，build 後用來確認內文有渲染進 HTML */
export function pageTitles(): Record<string, string> {
  return Object.fromEntries([
    ...projectCategories.flatMap((cat) =>
      cat.projects.map((p) => [`/projects/${cat.key}/${p.slug}`, p.title]),
    ),
    ...noteCategories.flatMap((cat) =>
      cat.notes.map((n) => [`/notes/${cat.key}/${n.slug}`, n.title]),
    ),
  ]);
}
