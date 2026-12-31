import { ToolsLanding } from '../pages/ToolsPage/ToolsLanding';
import { PageMeta } from '../components/PageMeta';

export default function ToolsLandingRoute() {
  return (
    <>
      <PageMeta title="工具" />
      <ToolsLanding />
    </>
  );
}
