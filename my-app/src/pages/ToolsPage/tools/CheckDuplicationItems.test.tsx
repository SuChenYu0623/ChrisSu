// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CheckDuplicationItems } from './CheckDuplicationItems';

afterEach(cleanup);

const KEY_LABEL = /比對的 key/;

const setup = () => {
  render(
    <MemoryRouter>
      <CheckDuplicationItems />
    </MemoryRouter>,
  );
  const fill = (label: string | RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const check = () => fireEvent.click(screen.getByRole('button', { name: '檢查' }));
  const output = (label: string) =>
    JSON.parse(screen.getByLabelText<HTMLTextAreaElement>(label).value || 'null');
  return { fill, check, output };
};

describe('重複元素工具', () => {
  it('第一次出現的算不重複，之後再出現的算重複', () => {
    const { fill, check, output } = setup();
    fill('輸入陣列', '[1, 2, 2, 3]');
    check();

    expect(output('重複的項目')).toEqual([2]);
    expect(output('不重複的項目')).toEqual([1, 2, 3]);
    expect(screen.getByText('重複 1 筆、不重複 3 筆')).toBeTruthy();
  });

  it('可以用巢狀 key 比對', () => {
    const { fill, check, output } = setup();
    fill('輸入陣列', '[{ a: { id: 1 }, n: "x" }, { a: { id: 1 }, n: "y" }, { a: { id: 2 } }]');
    fill(KEY_LABEL, 'a.id');
    check();

    expect(output('重複的項目')).toEqual([{ a: { id: 1 }, n: 'y' }]);
    expect(output('不重複的項目')).toEqual([{ a: { id: 1 }, n: 'x' }, { a: { id: 2 } }]);
  });

  it('提示有幾筆缺少指定的 key', () => {
    const { fill, check } = setup();
    fill('輸入陣列', '[{ id: 1 }, { id: 1 }, { name: "no id" }]');
    fill(KEY_LABEL, 'id');
    check();

    expect(screen.getByText(/其中 1 筆沒有「id」，未參與比對/)).toBeTruthy();
  });

  it('無法解析時顯示錯誤，不顯示結果', () => {
    const { fill, check, output } = setup();
    fill('輸入陣列', '[1, 2');
    check();

    expect(screen.getByRole('alert').textContent).toMatch(/^無法解析：/);
    expect(output('重複的項目')).toBeNull();
  });

  it('修改輸入後清掉舊結果與錯誤', () => {
    const { fill, check, output } = setup();
    fill('輸入陣列', '[1, 1]');
    check();
    expect(output('重複的項目')).toEqual([1]);

    fill('輸入陣列', '[1, 1, 2]');
    expect(output('重複的項目')).toBeNull();
    expect(screen.queryByText(/重複 \d+ 筆/)).toBeNull();

    fill('輸入陣列', '[1,');
    check();
    expect(screen.getByRole('alert')).toBeTruthy();
    fill(KEY_LABEL, 'id');
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
