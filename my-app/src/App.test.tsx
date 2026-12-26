// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import App from './App';

// jsdom 沒有 matchMedia，導覽列的主題切換會用到
beforeAll(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
});

afterEach(cleanup);

const renderAt = (hash: string) => {
  window.location.hash = hash;
  render(<App />);
};

describe('路由', () => {
  it('根路徑導到首頁', async () => {
    renderAt('#/');
    expect(await screen.findByRole('heading', { level: 1, name: /Chris Su/ })).toBeTruthy();
    expect(window.location.hash).toBe('#/introduction');
  });

  it('不存在的路徑導到首頁', async () => {
    renderAt('#/no-such-page');
    expect(await screen.findByRole('heading', { level: 1, name: /Chris Su/ })).toBeTruthy();
    expect(window.location.hash).toBe('#/introduction');
  });

  it.each([
    ['#/introduction', /Chris Su/, 'About'],
    ['#/projects', '專案', 'Projects'],
    ['#/notes', '筆記總覽', 'Notes'],
    ['#/tools', 'Tools', 'Tools'],
    ['#/photos', '相片專區', 'Photos'],
  ])('%s 顯示對應頁面，導覽列標出目前項目', async (hash, heading, navLabel) => {
    renderAt(hash);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeTruthy();
    const current = screen
      .getAllByRole('link', { current: 'page' })
      .map((a) => a.textContent?.trim());
    expect(current).toContain(navLabel);
  });

  it('不存在的相簿導回相簿總覽', async () => {
    renderAt('#/photos/no-such-album');
    expect(await screen.findByRole('heading', { level: 1, name: '相片專區' })).toBeTruthy();
    expect(window.location.hash).toBe('#/photos');
  });
});
