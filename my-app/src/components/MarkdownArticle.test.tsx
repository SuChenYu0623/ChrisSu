// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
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

  it('題目（h1）沒有連結', () => {
    render(
      <MemoryRouter>
        <MarkdownArticle text={md} headings={extractHeadings(md)} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 }).querySelector('a')).toBeNull();
  });
});
