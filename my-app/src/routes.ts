import { type RouteConfig, index, route } from '@react-router/dev/routes';

// 各區自己的 * 讓找不到的畫面留在該區的 layout 裡
export default [
  index('routes/home.tsx'),
  route('projects', 'pages/ProjectsPage/index.tsx', [
    index('routes/projects-landing.tsx'),
    route(':category', 'routes/project-category.tsx'),
    route(':category/:slug', 'routes/project.tsx'),
    route('*', 'routes/not-found.tsx', { id: 'projects-not-found' }),
  ]),
  route('notes', 'pages/NotesPage/index.tsx', [
    index('routes/notes-landing.tsx'),
    route(':category', 'routes/note-category.tsx'),
    route(':category/:slug', 'routes/note.tsx'),
    route('*', 'routes/not-found.tsx', { id: 'notes-not-found' }),
  ]),
  route('tools', 'pages/ToolsPage/index.tsx', [
    index('routes/tools-landing.tsx'),
    route('cookie-diff', 'routes/tool-cookie-diff.tsx'),
    route('duplication-check', 'routes/tool-duplication-check.tsx'),
    route('*', 'routes/tool-not-found.tsx'),
  ]),
  route('photos', 'pages/PhotoPage/index.tsx', [
    index('routes/photos-landing.tsx'),
    route(':albumId', 'routes/album.tsx'),
    route('*', 'routes/not-found.tsx', { id: 'photos-not-found' }),
  ]),
  route('*', 'routes/not-found.tsx', { id: 'not-found' }),
] satisfies RouteConfig;
