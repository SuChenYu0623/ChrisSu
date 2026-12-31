import type { Route } from './+types/project';
import { PageMeta } from '../components/PageMeta';
import { findProject } from '../data/projects';
import { ProjectPage } from '../pages/ProjectsPage/ProjectPage';

const files = import.meta.glob<string>('../pages/ProjectsPage/projects/**/*.md', {
  query: '?raw',
  import: 'default',
});

// build 時執行：把內文放進預先渲染的 HTML 與 .data 檔
export async function loader({ params }: Route.LoaderArgs) {
  const load = files[`../pages/ProjectsPage/projects/${params.category}/${params.slug}.md`];
  return { text: load ? await load() : '' };
}

// 不存在的專案沒有 .data 檔可抓，先用索引擋掉，交給頁面顯示找不到
export async function clientLoader({ params, serverLoader }: Route.ClientLoaderArgs) {
  if (!findProject(params.category, params.slug)) return { text: '' };
  return serverLoader();
}

export default function ProjectRoute({ loaderData, params }: Route.ComponentProps) {
  const found = findProject(params.category, params.slug);
  return (
    <>
      {found ? (
        <PageMeta title={found.project.title} description={found.project.summary} />
      ) : (
        <PageMeta title="找不到頁面" noindex />
      )}
      <ProjectPage text={loaderData.text} />
    </>
  );
}
