// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import { ExperienceLength } from './ExperienceLength';

// 直接用 hydrateRoot 時要自己告訴 React 這是測試環境
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const setToday = (iso: string) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(iso));
};

describe('ExperienceLength', () => {
  it('依今天的日期顯示年資', () => {
    setToday('2026-12-31T12:00:00');
    expect(render(<ExperienceLength />).container.textContent).toBe('4 年 5 個月');
  });

  it('HTML 是幾個月前產生的，瀏覽器接手後換成當下的年資，且沒有 hydration 錯誤', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    setToday('2026-12-31T12:00:00');
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ExperienceLength />);
    expect(container.textContent).toBe('4 年 5 個月');

    setToday('2027-03-10T12:00:00');
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <ExperienceLength />);
    });
    expect(container.textContent).toBe('4 年 8 個月');
    expect(errors.mock.calls).toEqual([]);
    act(() => root.unmount());
    errors.mockRestore();
  });
});
