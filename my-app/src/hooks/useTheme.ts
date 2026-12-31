import { useCallback, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// <html> 上的 data-theme 是唯一來源，畫面出現前由 initTheme 設好
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

/**
 * 畫面出現前決定主題：使用者存過就用存的，否則跟系統設定。
 * 會被轉成字串放進 <head> 的行內 script，所以不能引用外部的東西。
 */
export function initTheme(): void {
  let theme = 'light';
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) theme = 'dark';
  } catch {
    // 讀不到 localStorage（例如隱私模式）就用預設
  }
  document.documentElement.dataset.theme = theme;
}

export function useTheme() {
  // build 時與 hydration 的第一次渲染都是 light，之後才換成實際的主題，HTML 才對得上
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => 'light');

  const toggle = useCallback(() => {
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem(STORAGE_KEY, next);
    listeners.forEach((listener) => listener());
  }, []);

  return { theme, toggle };
}
