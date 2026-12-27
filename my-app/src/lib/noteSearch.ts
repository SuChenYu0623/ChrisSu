export type Snippet = { before: string; match: string; after: string };

const BEFORE = 12;
const AFTER = 24;

/** 去掉第一個 H1 與 markdown 符號，換行併成空白，得到可以比對與顯示的純文字 */
function toPlainText(markdown: string): string {
  return markdown
    .replace(/^#\s+.*$/m, '')
    .replace(/^```.*$/gm, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(#{1,6}|[-*+]|>|\d+\.)\s+/gm, '')
    .replace(/[`*|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 在筆記內文找第一個符合的位置（不分大小寫），回傳關鍵字與前後文。
 * 不比對第一個 H1：標題由呼叫端另外比對。
 */
export function findSnippet(markdown: string, query: string): Snippet | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const text = toPlainText(markdown);
  const index = text.toLowerCase().indexOf(q);
  if (index === -1) return null;

  const start = Math.max(0, index - BEFORE);
  const end = Math.min(text.length, index + q.length + AFTER);
  return {
    before: (start > 0 ? '…' : '') + text.slice(start, index),
    match: text.slice(index, index + q.length),
    after: text.slice(index + q.length, end) + (end < text.length ? '…' : ''),
  };
}
