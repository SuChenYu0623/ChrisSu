import { ProjectsLanding } from '../pages/ProjectsPage/ProjectsLanding';
import { PageMeta } from '../components/PageMeta';

export default function ProjectsLandingRoute() {
  return (
    <>
      <PageMeta title="專案" />
      <ProjectsLanding />
    </>
  );
}
