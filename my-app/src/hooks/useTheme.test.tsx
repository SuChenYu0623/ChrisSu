// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { useTheme } from './useTheme';

function Probe() {
  const { theme, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle}>
      {theme}
    </button>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
});
afterEach(cleanup);

describe('useTheme', () => {
  it('以 <html> 上的 data-theme 為準（由 head 的行內 script 先設好）', () => {
    document.documentElement.dataset.theme = 'dark';
    render(<Probe />);
    expect(screen.getByRole('button').textContent).toBe('dark');
  });

  it('掛載時不寫 localStorage，不會蓋掉使用者存的值', () => {
    window.localStorage.setItem('theme', 'dark');
    document.documentElement.dataset.theme = 'dark';
    render(<Probe />);
    expect(window.localStorage.getItem('theme')).toBe('dark');
  });

  it('沒有存過主題時，掛載後 localStorage 仍然是空的', () => {
    document.documentElement.dataset.theme = 'light';
    render(<Probe />);
    expect(window.localStorage.getItem('theme')).toBeNull();
  });

  it('切換時更新 data-theme 並存進 localStorage', () => {
    document.documentElement.dataset.theme = 'light';
    render(<Probe />);
    act(() => screen.getByRole('button').click());
    expect(screen.getByRole('button').textContent).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem('theme')).toBe('dark');
  });

  it('build 時（沒有瀏覽器狀態）固定渲染成 light', () => {
    document.documentElement.dataset.theme = 'dark';
    expect(renderToString(<Probe />)).toContain('>light<');
  });
});
