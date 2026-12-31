import { NotFound } from '../components/NotFound';
import { PageMeta } from '../components/PageMeta';

export default function NotFoundRoute() {
  return (
    <>
      <PageMeta title="找不到頁面" noindex />
      <NotFound />
    </>
  );
}
