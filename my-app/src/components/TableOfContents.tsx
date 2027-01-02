import { useEffect, useState } from 'react';
import type { Heading } from '../lib/extractHeadings';
import styles from './TableOfContents.module.css';

type Props = { headings: Heading[] };

function goToHeading(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
  // 網址換成這個小標，方便複製；沿用原本的 state，router 的瀏覽紀錄才不會亂
  history.replaceState(history.state, '', `#${id}`);
}

/** 筆記頁在內層容器捲動，專案頁在視窗捲動：找出實際在捲動的那一個 */
function findScroller(el: Element): HTMLElement | Window {
  for (let node = el.parentElement; node; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return window;
}

/** 內容不夠長、根本不能捲動時不算在頁尾 */
function isAtBottom(scroller: HTMLElement | Window): boolean {
  const [top, visible, total] =
    scroller instanceof Window
      ? [window.scrollY, window.innerHeight, document.documentElement.scrollHeight]
      : [scroller.scrollTop, scroller.clientHeight, scroller.scrollHeight];
  return total > visible + 2 && top + visible >= total - 2;
}

export function TableOfContents({ headings }: Props) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (headings.length === 0) return;
    const lastId = headings[headings.length - 1].id;
    const lastEl = document.getElementById(lastId);
    const scroller = lastEl ? findScroller(lastEl) : window;
    const atBottom = () => isAtBottom(scroller);

    const observer = new IntersectionObserver(
      (entries) => {
        // 捲到頁尾時由 onScroll 決定，最後一個標題可能永遠進不了觀察區
        if (atBottom()) return;
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-80px 0px -70% 0px' },
    );
    const elements: Element[] = [];
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    }
    const onScroll = () => {
      if (atBottom()) setActiveId(lastId);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      elements.forEach((el) => observer.unobserve(el));
      observer.disconnect();
    };
  }, [headings]);

  if (headings.length === 0) return null;

  // 還沒捲動、頁面短到不能捲動、或剛換到另一篇時，沒有任何小標被標記：當成在第一節
  const currentId = headings.some((h) => h.id === activeId) ? activeId : headings[0].id;

  return (
    <nav aria-label="目錄" className={styles.toc}>
      <div className={styles.tocTitle}>目錄</div>
      <ul className={styles.list}>
        {headings.map((h) => (
          <li
            key={h.id}
            data-active={currentId === h.id}
            className={h.level === 3 ? `${styles.item} ${styles.itemIndent}` : styles.item}
          >
            <a
              href={`#${h.id}`}
              aria-current={currentId === h.id ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault();
                goToHeading(h.id);
              }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
