// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { albums } from '../../data/photos';
import { AlbumDetail } from './AlbumDetail';

// jsdom 沒有 scrollIntoView，Lightbox 的縮圖列會用到
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(cleanup);

const album = albums[0];
const ALBUM_PATH = `/photos/${album.id}`;

function CurrentUrl() {
  const { pathname, search } = useLocation();
  return <output data-testid="url">{pathname + search}</output>;
}

// 先放一筆 /photos，才看得出關閉 Lightbox 是退回相簿，還是退過頭
const renderAt = (entry: string) =>
  render(
    <MemoryRouter initialEntries={['/photos', entry]}>
      <CurrentUrl />
      <Routes>
        <Route path="/photos" element={<h1>相簿總覽</h1>} />
        <Route path="/photos/:albumId" element={<AlbumDetail />} />
      </Routes>
    </MemoryRouter>,
  );

const url = () => screen.getByTestId('url').textContent;
const dialog = () => screen.queryByRole('dialog', { name: '圖片檢視' });
const key = (k: string) => fireEvent.keyDown(window, { key: k });

describe('相簿的 Lightbox', () => {
  it('網址帶 photo 參數時直接開啟那一張', () => {
    renderAt(`${ALBUM_PATH}?photo=2`);
    expect(dialog()).toBeTruthy();
    expect(screen.getByText(`3 / ${album.photos.length}`)).toBeTruthy();
  });

  it('photo 參數超出範圍時不開啟', () => {
    renderAt(`${ALBUM_PATH}?photo=99`);
    expect(dialog()).toBeNull();
  });

  it('點縮圖開啟，網址帶上 photo 參數', () => {
    renderAt(ALBUM_PATH);
    fireEvent.click(screen.getByRole('button', { name: `查看 ${album.photos[1].alt}` }));
    expect(dialog()).toBeTruthy();
    expect(url()).toBe(`${ALBUM_PATH}?photo=1`);
  });

  it('切換多張後關閉，一次就回到相簿', () => {
    renderAt(ALBUM_PATH);
    fireEvent.click(screen.getByRole('button', { name: `查看 ${album.photos[0].alt}` }));
    key('ArrowRight');
    key('ArrowRight');
    expect(url()).toBe(`${ALBUM_PATH}?photo=2`);
    key('ArrowLeft');
    expect(url()).toBe(`${ALBUM_PATH}?photo=1`);

    key('Escape');

    expect(dialog()).toBeNull();
    expect(url()).toBe(ALBUM_PATH);
  });

  it('從網址直接開啟後關閉，留在相簿而不是退到上一頁', () => {
    renderAt(`${ALBUM_PATH}?photo=3`);
    fireEvent.click(screen.getByRole('button', { name: '關閉' }));
    expect(dialog()).toBeNull();
    expect(url()).toBe(ALBUM_PATH);
  });

  it('第一張按左、最後一張按右都不會動', () => {
    renderAt(`${ALBUM_PATH}?photo=0`);
    key('ArrowLeft');
    expect(url()).toBe(`${ALBUM_PATH}?photo=0`);
    key('End');
    expect(url()).toBe(`${ALBUM_PATH}?photo=${album.photos.length - 1}`);
    key('ArrowRight');
    expect(url()).toBe(`${ALBUM_PATH}?photo=${album.photos.length - 1}`);
  });
});
