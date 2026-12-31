import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { NotFound } from '../../components/NotFound';
import { findAlbumById } from '../../data/photos';
import { useHydrated } from '../../hooks/useHydrated';
import { MasonryGrid } from './MasonryGrid';
import { Lightbox } from './Lightbox';
import styles from './AlbumDetail.module.css';

export function AlbumDetail() {
  const { albumId } = useParams<{ albumId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  // 預先渲染的 HTML 沒有 query string，Lightbox 等瀏覽器接手後才依網址開啟
  const hydrated = useHydrated();
  const album = albumId ? findAlbumById(albumId) : undefined;

  if (!album) return <NotFound what="相簿" to="/photos" label="回相簿總覽" />;

  const photoParam = searchParams.get('photo');
  const parsed = photoParam !== null ? Number(photoParam) : NaN;
  const lightboxIndex =
    hydrated && Number.isInteger(parsed) && parsed >= 0 && parsed < album.photos.length
      ? parsed
      : null;

  // 開啟時多一筆瀏覽紀錄，按上一頁就會關閉；切換照片只取代目前這一筆
  const openedHere = (location.state as { lightbox?: boolean } | null)?.lightbox === true;
  const showPhoto = (index: number) => {
    setSearchParams(
      { photo: String(index) },
      {
        replace: lightboxIndex !== null,
        state: { lightbox: openedHere || lightboxIndex === null },
      },
    );
  };
  // 從網址直接進來的沒有可以退回的紀錄，改成取代網址
  const closeLightbox = () => {
    if (openedHere) navigate(-1);
    else setSearchParams({}, { replace: true });
  };

  const metaParts = [album.date, `${album.photos.length} 張`].filter(Boolean);

  return (
    <article className={styles.detail}>
      <header className={styles.toolbar}>
        <Link to="/photos" className={styles.back}>
          ← 返回相簿總覽
        </Link>
        <div>
          <h1 className={styles.title}>{album.title}</h1>
          {metaParts.length > 0 && <div className={styles.meta}>{metaParts.join(' · ')}</div>}
        </div>
      </header>
      <MasonryGrid photos={album.photos} onPhotoClick={showPhoto} />
      {lightboxIndex !== null && (
        <Lightbox
          photos={album.photos}
          currentIndex={lightboxIndex}
          onClose={closeLightbox}
          onChangeIndex={showPhoto}
        />
      )}
    </article>
  );
}
