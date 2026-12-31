import { NotFound } from '../components/NotFound';
import { PageMeta } from '../components/PageMeta';

export default function ToolNotFoundRoute() {
  return (
    <>
      <PageMeta title="找不到頁面" noindex />
      <NotFound what="工具" to="/tools" label="回工具總覽" />
    </>
  );
}
