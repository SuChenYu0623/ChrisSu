// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { navItems } from '../data/nav';
import { NavigationBar } from './NavigationBar';

afterEach(cleanup);

const currentAt = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <NavigationBar items={navItems} />
    </MemoryRouter>,
  );
  return [
    ...new Set(screen.getAllByRole('link', { current: 'page' }).map((a) => a.textContent?.trim())),
  ];
};

describe('導覽列標出目前項目', () => {
  it.each([
    ['/', 'About'],
    ['/projects', 'Projects'],
    ['/projects/ai-applications/due-diligence-ai', 'Projects'],
    ['/notes/work/ai-applications', 'Notes'],
    ['/tools/cookie-diff', 'Tools'],
    ['/photos', 'Photos'],
  ])('%s → %s', (path, label) => {
    // logo 也連到首頁，所以首頁時 About 與 logo 都是目前項目
    expect(currentAt(path)).toContain(label);
    if (path !== '/') expect(currentAt(path)).not.toContain('About');
  });
});
