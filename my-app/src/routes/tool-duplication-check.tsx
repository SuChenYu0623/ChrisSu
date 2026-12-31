import { CheckDuplicationItems } from '../pages/ToolsPage/tools/CheckDuplicationItems';
import { PageMeta } from '../components/PageMeta';
import { tools } from '../data/tools';

const TOOL = tools.find((t) => t.slug === 'duplication-check')!;

export default function DuplicationCheckRoute() {
  return (
    <>
      <PageMeta title={TOOL.label} description={TOOL.description} />
      <CheckDuplicationItems />
    </>
  );
}
