// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { NoteCategory } from '../../types';
import { Sidebar } from './Sidebar';

vi.mock('./loadNoteTexts', () => ({
  loadNoteTexts: vi.fn().mockResolvedValue({
    'work/crawler': '# 爬蟲系統\n\n失敗時以 retry 佇列重新排入。',
    'work/pipeline': '# 資料流程\n\n每日排程匯入。',
    'tips/python': '# Python 指令\n\nrequests 的 Retry 設定。',
  }),
}));

const categories: NoteCategory[] = [
  {
    key: 'work',
    label: '案例',
    notes: [
      { slug: 'crawler', title: '爬蟲系統' },
      { slug: 'pipeline', title: '資料流程' },
    ],
  },
  { key: 'tips', label: '速查', notes: [{ slug: 'python', title: 'Python 指令' }] },
];

afterEach(cleanup);

const setup = () => {
  render(
    <MemoryRouter>
      <Sidebar categories={categories} />
    </MemoryRouter>,
  );
  const input = screen.getByRole('searchbox', { name: '搜尋筆記' });
  const search = (value: string) => fireEvent.change(input, { target: { value } });
  const titles = () => screen.queryAllByRole('link').map((a) => a.textContent);
  return { input, search, titles };
};

describe('筆記側欄搜尋', () => {
  it('原文載入前只比對標題', () => {
    const { search, titles } = setup();
    search('retry');
    expect(titles()).toEqual([]);
    expect(screen.getByText('找不到符合的筆記')).toBeTruthy();
    search('資料');
    expect(titles()).toEqual(['資料流程']);
  });

  it('點進搜尋框後可以搜尋內文，並顯示前後文', async () => {
    const { input, search, titles } = setup();
    fireEvent.focus(input);
    search('retry');

    const snippet = await screen.findByText('retry', { selector: 'mark' });
    expect(snippet.parentElement?.textContent).toBe('失敗時以 retry 佇列重新排入。');
    expect(titles()).toEqual(['爬蟲系統', 'Python 指令']);
    expect(screen.getByText('Retry', { selector: 'mark' })).toBeTruthy();
  });

  it('只有標題符合時不顯示前後文', async () => {
    const { input, search, titles } = setup();
    fireEvent.focus(input);
    search('retry');
    await screen.findByText('retry', { selector: 'mark' });

    search('爬蟲');
    expect(titles()).toEqual(['爬蟲系統']);
    expect(document.querySelector('mark')).toBeNull();
  });

  it('清空搜尋後恢復完整清單，不留前後文', async () => {
    const { input, search, titles } = setup();
    fireEvent.focus(input);
    search('retry');
    await screen.findByText('retry', { selector: 'mark' });

    search('');
    expect(titles()).toEqual(['爬蟲系統', '資料流程', 'Python 指令']);
    expect(document.querySelector('mark')).toBeNull();
  });

  it('前後文放在連結外面，連結的名稱仍是筆記標題', async () => {
    const { input, search } = setup();
    fireEvent.focus(input);
    search('排程');
    await screen.findByText('排程', { selector: 'mark' });
    const item = screen.getByRole('link', { name: '資料流程' }).closest('li')!;
    expect(within(item).getByText('排程', { selector: 'mark' })).toBeTruthy();
  });
});
