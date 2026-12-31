import { NotesLanding } from '../pages/NotesPage/NotesLanding';
import { PageMeta } from '../components/PageMeta';

export default function NotesLandingRoute() {
  return (
    <>
      <PageMeta title="筆記" />
      <NotesLanding />
    </>
  );
}
