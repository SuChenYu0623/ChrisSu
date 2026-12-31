import type { Route } from './+types/note-category';
import { PageMeta } from '../components/PageMeta';
import { noteCategories } from '../data/notes';
import { CategoryDetail } from '../pages/NotesPage/CategoryDetail';

export default function NoteCategoryRoute({ params }: Route.ComponentProps) {
  const category = noteCategories.find((c) => c.key === params.category);
  return (
    <>
      {category ? (
        <PageMeta title={`${category.label}筆記`} />
      ) : (
        <PageMeta title="找不到頁面" noindex />
      )}
      <CategoryDetail />
    </>
  );
}
