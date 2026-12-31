import type { Route } from './+types/project-category';
import { PageMeta } from '../components/PageMeta';
import { findCategory } from '../data/projects';
import { ProjectCategoryPage } from '../pages/ProjectsPage/ProjectCategoryPage';

export default function ProjectCategoryRoute({ params }: Route.ComponentProps) {
  const category = findCategory(params.category);
  return (
    <>
      {category ? (
        <PageMeta title={category.label} description={category.description} />
      ) : (
        <PageMeta title="找不到頁面" noindex />
      )}
      <ProjectCategoryPage />
    </>
  );
}
