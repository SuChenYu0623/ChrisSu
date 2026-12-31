export const SITE_NAME = 'Chris Su';
export const SITE_TITLE = "Chris Su's Personal Webpage";
export const SITE_DESCRIPTION = '蘇禎佑（Chris Su）個人網站 — AI 應用 / 數據工程';

type Input = {
  title?: string;
  description?: string;
  /** 不含子路徑的路徑，例如 `/projects/a/b` */
  pathname: string;
  /** 部署的子路徑，例如 `/ChrisSu/` */
  base: string;
  /** 正式站的網域；沒有就不輸出完整網址 */
  origin?: string;
};

export type PageMetaValues = {
  title: string;
  description: string;
  image: string;
  /** 帶結尾斜線的完整網址，與 GitHub Pages 實際回應的網址一致 */
  url?: string;
};

export function buildPageMeta({
  title,
  description,
  pathname,
  base,
  origin,
}: Input): PageMetaValues {
  const path = pathname.replace(/^\/+|\/+$/g, '');
  return {
    title: title ? `${title} | ${SITE_NAME}` : SITE_TITLE,
    description: description ?? SITE_DESCRIPTION,
    image: `${origin ?? ''}${base}home_icon.jpg`,
    url: origin ? `${origin}${base}${path ? `${path}/` : ''}` : undefined,
  };
}
