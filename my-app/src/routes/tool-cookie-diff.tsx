import { CheckCookieDiff } from '../pages/ToolsPage/tools/CheckCookieDiff';
import { PageMeta } from '../components/PageMeta';
import { tools } from '../data/tools';

const TOOL = tools.find((t) => t.slug === 'cookie-diff')!;

export default function CookieDiffRoute() {
  return (
    <>
      <PageMeta title={TOOL.label} description={TOOL.description} />
      <CheckCookieDiff />
    </>
  );
}
