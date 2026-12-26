// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { NotesLanding } from './NotesLanding';

vi.mock('../../data/notes', () => {
  const notes = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ slug: `note-${i}`, title: `筆記 ${i + 1}` }));
  return {
    noteCategories: [
      { key: 'many', label: '很多篇', notes: notes(7) },
      { key: 'five', label: '剛好五篇', notes: notes(5) },
    ],
  };
});

afterEach(cleanup);

describe('筆記總覽', () => {
  it('超過 5 篇的分類只列前 5 篇，並顯示還有幾篇', () => {
    render(
      <MemoryRouter>
        <NotesLanding />
      </MemoryRouter>,
    );

    const many = screen.getByRole('link', { name: /很多篇/ });
    expect(within(many).getAllByRole('listitem')).toHaveLength(5);
    expect(within(many).getByText('還有 2 篇 →')).toBeTruthy();

    const five = screen.getByRole('link', { name: /剛好五篇/ });
    expect(within(five).getAllByRole('listitem')).toHaveLength(5);
    expect(within(five).queryByText(/還有/)).toBeNull();

    expect(screen.getByText('共 12 篇筆記，分 2 個分類')).toBeTruthy();
  });
});
