// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CopyButton } from './CopyButton';

const stubClipboard = (writeText: (text: string) => Promise<void>) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('CopyButton', () => {
  it('無障礙名稱用 label，畫面顯示「複製」', () => {
    render(<CopyButton text="abc" label="複製程式碼" />);
    const button = screen.getByRole('button', { name: '複製程式碼' });
    expect(button.textContent).toBe('複製');
  });

  it('內容為空時停用', () => {
    render(<CopyButton text="" label="複製程式碼" />);
    expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(true);
  });

  it('複製成功時把內容寫進剪貼簿並顯示「已複製 ✓」', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    render(<CopyButton text="abc" label="複製程式碼" />);

    fireEvent.click(screen.getByRole('button'));

    expect(await screen.findByRole('button', { name: '已複製 ✓' })).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith('abc');
  });

  it('複製失敗時顯示「複製失敗」', async () => {
    stubClipboard(vi.fn().mockRejectedValue(new Error('denied')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<CopyButton text="abc" label="複製程式碼" />);

    fireEvent.click(screen.getByRole('button'));

    expect(await screen.findByRole('button', { name: '複製失敗' })).toBeTruthy();
  });
});
