import { useLocation } from 'react-router';
import { buildPageMeta } from '../lib/pageMeta';

type Props = {
  /** 頁面標題；不給就用站名 */
  title?: string;
  description?: string;
  /** 找不到頁面時不要被搜尋引擎收錄 */
  noindex?: boolean;
};

/** 每頁的 title、description 與 og 標籤。React 19 會把它們放進 <head> */
export function PageMeta({ title, description, noindex }: Props) {
  const { pathname } = useLocation();
  const meta = buildPageMeta({
    title,
    description,
    pathname,
    base: import.meta.env.BASE_URL,
    origin: import.meta.env.VITE_SITE_ORIGIN,
  });

  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:image" content={meta.image} />
      {meta.url && <meta property="og:url" content={meta.url} />}
      {meta.url && <link rel="canonical" href={meta.url} />}
      {noindex && <meta name="robots" content="noindex" />}
    </>
  );
}
