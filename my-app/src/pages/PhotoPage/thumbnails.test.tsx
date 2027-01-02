// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { albums } from '../../data/photos';
import { AlbumCover } from './AlbumCover';
import { Lightbox } from './Lightbox';
import { MasonryGrid } from './MasonryGrid';

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);

const album = albums[0];
const srcs = (root: HTMLElement) =>
  [...root.querySelectorAll('img')].map((img) => img.getAttribute('src'));

describe('相簿的縮圖', () => {
  // 開發與測試時縮圖是 /@imagetools/… 的暫時網址，build 後才是 .webp 檔
  it('每張照片都有跟原圖不同的縮圖', () => {
    for (const photo of albums.flatMap((a) => a.photos)) {
      expect(photo.thumb).toBeTruthy();
      expect(photo.thumb).not.toBe(photo.src);
    }
  });

  it('格狀頁載入縮圖，不載入原圖', () => {
    const { container } = render(<MasonryGrid photos={album.photos} onPhotoClick={() => {}} />);
    expect(srcs(container)).toEqual(album.photos.map((p) => p.thumb));
  });

  it('格狀頁另外提供兩種寬度，讓高解析度螢幕挑大的那張', () => {
    const { container } = render(<MasonryGrid photos={album.photos} onPhotoClick={() => {}} />);
    const imgs = [...container.querySelectorAll('img')];
    expect(imgs.map((img) => img.getAttribute('srcset'))).toEqual(
      album.photos.map((p) => p.thumbSrcSet),
    );
    for (const img of imgs) {
      expect(img.getAttribute('srcset')).toMatch(/ 640w, .+ \d+w$/);
      expect(img.getAttribute('sizes')).toBeTruthy();
    }
  });

  it('相簿封面用縮圖', () => {
    const { container } = render(
      <MemoryRouter>
        <AlbumCover album={album} />
      </MemoryRouter>,
    );
    expect(srcs(container)).toEqual([album.photos[0].thumb]);
  });

  it('Lightbox 的大圖用原圖，底部那排用縮圖', () => {
    render(
      <Lightbox
        photos={album.photos}
        currentIndex={1}
        onClose={() => {}}
        onChangeIndex={() => {}}
      />,
    );
    const all = srcs(screen.getByRole('dialog'));
    expect(all[0]).toBe(album.photos[1].src);
    expect(all.slice(1)).toEqual(album.photos.map((p) => p.thumb));
  });
});
