/** 捲到某個小標、把焦點移過去，並把網址換成該小標（不新增瀏覽紀錄） */
export function goToHeading(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
  // 沿用原本的 state，router 的瀏覽紀錄才不會亂
  history.replaceState(history.state, '', `#${id}`);
}
