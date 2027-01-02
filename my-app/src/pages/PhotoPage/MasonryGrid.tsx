import type { Photo } from '../../types';
import styles from './MasonryGrid.module.css';

// 跟 MasonryGrid.module.css 的欄數斷點一致：單欄、兩欄、三欄（外框 1100px）
const SIZES = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 350px';

type Props = {
  photos: Photo[];
  onPhotoClick: (index: number) => void;
};

export function MasonryGrid({ photos, onPhotoClick }: Props) {
  return (
    <div className={styles.grid}>
      {photos.map((photo, index) => (
        <button
          key={photo.src}
          type="button"
          className={styles.figure}
          onClick={() => onPhotoClick(index)}
          aria-label={`查看 ${photo.alt}`}
        >
          <img
            className={styles.image}
            src={photo.thumb}
            srcSet={photo.thumbSrcSet}
            sizes={SIZES}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
          />
        </button>
      ))}
    </div>
  );
}
