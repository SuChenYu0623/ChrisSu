// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Heading } from '../lib/extractHeadings';
import { TableOfContents } from './TableOfContents';

const headings: Heading[] = [
  { id: '目的', text: '目的', level: 2, line: 3 },
  { id: '做法', text: '做法', level: 2, line: 9 },
  { id: 'retry', text: 'Retry', level: 3, line: 12 },
];

beforeAll(() => {
  // jsdom 沒有這兩個 API
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  history.replaceState(null, '', '/');
});

const setup = (list = headings) =>
  render(
    <>
      {list.map((h) => (
        <h2 key={h.id} id={h.id} tabIndex={-1}>
          {h.text}
        </h2>
      ))}
      <TableOfContents headings={list} />
    </>,
  );

describe('目錄', () => {
  it('每一項是連到該小標的連結', () => {
    setup();
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '#目的',
      '#做法',
      '#retry',
    ]);
  });

  it('點了會捲過去、移焦點，並把網址換成該小標，不新增瀏覽紀錄', () => {
    setup();
    const before = history.length;
    fireEvent.click(screen.getByRole('link', { name: '做法' }));
    const target = document.getElementById('做法');
    expect(target?.scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(target);
    expect(decodeURIComponent(location.hash)).toBe('#做法');
    expect(history.length).toBe(before);
  });

  it('還沒捲動時標出第一項', () => {
    setup();
    expect(screen.getByRole('link', { name: '目的' }).getAttribute('aria-current')).toBe(
      'location',
    );
    expect(screen.getByRole('link', { name: '做法' }).getAttribute('aria-current')).toBeNull();
  });

  it('換到另一篇時，標出新那一篇的第一項', () => {
    const { rerender } = setup();
    fireEvent.click(screen.getByRole('link', { name: '做法' }));
    const other: Heading[] = [{ id: '安裝', text: '安裝', level: 2, line: 2 }];
    rerender(<TableOfContents headings={other} />);
    expect(screen.getByRole('link', { name: '安裝' }).getAttribute('aria-current')).toBe(
      'location',
    );
  });
});
