import { PhotoLanding } from '../pages/PhotoPage/PhotoLanding';
import { PageMeta } from '../components/PageMeta';

export default function PhotosLandingRoute() {
  return (
    <>
      <PageMeta title="相片" />
      <PhotoLanding />
    </>
  );
}
