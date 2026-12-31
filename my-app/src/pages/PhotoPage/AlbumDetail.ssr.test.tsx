import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { albums } from '../../data/photos';
import { AlbumDetail } from './AlbumDetail';

describe('相簿頁的預先渲染', () => {
  it('網址帶 photo 參數時，HTML 裡也不含 Lightbox', () => {
    const html = renderToString(
      <MemoryRouter initialEntries={[`/photos/${albums[0].id}?photo=2`]}>
        <Routes>
          <Route path="/photos/:albumId" element={<AlbumDetail />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(html).toContain(albums[0].title);
    expect(html).not.toContain('role="dialog"');
  });
});
