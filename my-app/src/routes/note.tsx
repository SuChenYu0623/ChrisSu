import type { Route } from './+types/note';
import { PageMeta } from '../components/PageMeta';
import { prehighlight } from '../lib/prehighlight';
import { findNote } from '../data/notes';
import { noteDescription } from '../lib/noteDescription';
import { Note } from '../pages/NotesPage/Note';

const files = import.meta.glob<string>('../pages/NotesPage/notes/**/*.md', {
  query: '?raw',
  import: 'default',
});

const fileFor = (params: { category: string; slug: string }) =>
  files[`../pages/NotesPage/notes/${params.category}/${params.slug}.md`];

// build 時執行：把內文與上色好的程式碼放進預先渲染的 HTML。讀不到就讓 build 失敗，不產生空白頁
export async function loader({ params }: Route.LoaderArgs) {
  const load = fileFor(params);
  if (!load) throw new Error(`找不到筆記的內文：${params.category}/${params.slug}`);
  const text = await load();
  return { text, codeHtml: await prehighlight(text) };
}

// 站內切頁與上一頁時執行：自己讀內文，不抓 build 產生的 .data 檔；程式碼由瀏覽器端上色。
// GitHub Pages 會把網址轉成有結尾斜線的版本，React Router 對這種網址抓的是另一個檔名，會 404。
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const load = findNote(params.category, params.slug) && fileFor(params);
  return { text: load ? await load() : '' };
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
      <Note
        text={loaderData.text}
        codeHtml={'codeHtml' in loaderData ? loaderData.codeHtml : undefined}
      />
    </>
  );
}
