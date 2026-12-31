import type { Route } from './+types/album';
import { PageMeta } from '../components/PageMeta';
import { findAlbumById } from '../data/photos';
import { AlbumDetail } from '../pages/PhotoPage/AlbumDetail';

export default function AlbumRoute({ params }: Route.ComponentProps) {
  const album = findAlbumById(params.albumId);
  return (
    <>
      {album ? (
        <PageMeta title={album.title} description={album.description} />
      ) : (
        <PageMeta title="找不到頁面" noindex />
      )}
      <AlbumDetail />
    </>
  );
}
