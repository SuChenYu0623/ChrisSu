import type { Route } from './+types/note';
import { PageMeta } from '../components/PageMeta';
import { findNote } from '../data/notes';
import { noteDescription } from '../lib/noteDescription';
import { Note } from '../pages/NotesPage/Note';

const files = import.meta.glob<string>('../pages/NotesPage/notes/**/*.md', {
  query: '?raw',
  import: 'default',
});

// build 時執行：把內文放進預先渲染的 HTML 與 .data 檔
export async function loader({ params }: Route.LoaderArgs) {
  const load = files[`../pages/NotesPage/notes/${params.category}/${params.slug}.md`];
  return { text: load ? await load() : '' };
}

// 不存在的筆記沒有 .data 檔可抓，先用索引擋掉，交給頁面顯示找不到
export async function clientLoader({ params, serverLoader }: Route.ClientLoaderArgs) {
  if (!findNote(params.category, params.slug)) return { text: '' };
  return serverLoader();
}

export default function NoteRoute({ loaderData, params }: Route.ComponentProps) {
  const found = findNote(params.category, params.slug);
  return (
    <>
      {found ? (
        <PageMeta
          title={found.note.title}
          description={noteDescription(
            loaderData.text,
            `${found.note.title}｜${found.category.label}筆記`,
          )}
        />
      ) : (
        <PageMeta title="找不到頁面" noindex />
      )}
      <Note text={loaderData.text} />
    </>
  );
}
