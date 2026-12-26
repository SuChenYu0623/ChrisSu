// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CheckCookieDiff } from './CheckCookieDiff';

afterEach(cleanup);

const setup = () => {
  render(
    <MemoryRouter>
      <CheckCookieDiff />
    </MemoryRouter>,
  );
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const check = () => fireEvent.click(screen.getByRole('button', { name: '檢查' }));
  return { fill, check };
};

describe('Cookie 比對工具', () => {
  it('列出新增、消失與修改的 cookie', () => {
    const { fill, check } = setup();
    fill('原本的 cookie', 'a=1; b=2; c=3');
    fill('新的 cookie', 'a=1; b=9; d=4');
    check();

    expect(screen.getByText('有 3 個 cookie 不同')).toBeTruthy();
    const rows = screen.getAllByRole('row').slice(1);
    const cells = rows.map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    );
    expect(cells).toEqual(
      expect.arrayContaining([
        ['b', '2', '9', '修改'],
        ['c', '3', '', '消失'],
        ['d', '', '4', '新增'],
      ]),
    );
    expect(cells).toHaveLength(3);
  });

  it('兩組相同時只顯示訊息，不顯示表格', () => {
    const { fill, check } = setup();
    fill('原本的 cookie', 'a=1; b=2');
    fill('新的 cookie', 'b=2; a=1');
    check();

    expect(screen.getByText('兩組 cookie 相同')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('修改輸入後清掉舊結果', () => {
    const { fill, check } = setup();
    fill('原本的 cookie', 'a=1');
    fill('新的 cookie', 'a=2');
    check();
    expect(screen.getByRole('table')).toBeTruthy();

    fill('新的 cookie', 'a=3');

    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByText(/個 cookie 不同/)).toBeNull();
  });

  it('兩邊都空白時不顯示結果', () => {
    const { check } = setup();
    check();
    expect(screen.queryByText(/cookie 相同|cookie 不同/)).toBeNull();
  });
});
