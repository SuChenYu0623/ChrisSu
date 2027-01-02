// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { extractHeadings } from '../lib/extractHeadings';
import { MarkdownArticle } from './MarkdownArticle';

afterEach(cleanup);

const md = '# 題目\n\n## 遇到的問題\n\n內文\n\n### Retry 策略\n\n內文';

describe('文章的小標', () => {
  it('每個小標旁邊有連到自己的連結', () => {
    render(
      <MemoryRouter>
        <MarkdownArticle text={md} headings={extractHeadings(md)} />
      </MemoryRouter>,
    );
    const h2 = screen.getByRole('heading', { level: 2 });
    const h3 = screen.getByRole('heading', { level: 3 });
    expect(h2.id).toBe('遇到的問題');
    expect(h2.querySelector('a')?.getAttribute('href')).toBe('#遇到的問題');
    expect(h3.querySelector('a')?.getAttribute('href')).toBe('#retry-策略');
    expect(h2.querySelector('a')?.getAttribute('aria-label')).toBe('「遇到的問題」的連結');
  });

  it('點小標旁的連結只換網址，不新增瀏覽紀錄', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    Element.prototype.scrollIntoView = vi.fn();
    render(
      <MemoryRouter>
        <MarkdownArticle text={md} headings={extractHeadings(md)} />
      </MemoryRouter>,
    );
    const before = history.length;
    const h2 = screen.getByRole('heading', { level: 2 });
    fireEvent.click(h2.querySelector('a')!);
    expect(decodeURIComponent(location.hash)).toBe('#遇到的問題');
    expect(history.length).toBe(before);
    expect(h2.scrollIntoView).toHaveBeenCalled();
    history.replaceState(null, '', '/');
  });

  it('題目（h1）沒有連結', () => {
    render(
      <MemoryRouter>
        <MarkdownArticle text={md} headings={extractHeadings(md)} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 }).querySelector('a')).toBeNull();
  });

  it('重新 render 時沿用原本的小標與程式碼區塊，不重新掛載', () => {
    const text = `${md}\n\n\`\`\`python\nprint(1)\n\`\`\``;
    const headings = extractHeadings(text);
    const ui = (header: string) => (
      <MemoryRouter>
        <MarkdownArticle text={text} headings={headings} header={header} />
      </MemoryRouter>
    );
    const { rerender, container } = render(ui('a'));
    const h2 = screen.getByRole('heading', { level: 2 });
    const pre = container.querySelector('pre');
    rerender(ui('b'));
    expect(screen.getByRole('heading', { level: 2 })).toBe(h2);
    expect(container.querySelector('pre')).toBe(pre);
  });
});
