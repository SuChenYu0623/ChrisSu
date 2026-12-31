import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** build 時與 hydration 的第一次渲染回傳 false，之後回傳 true */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
