const MAX_LENGTH = 120;

const isSkipped = (line: string) => line === '' || /^(#\s|---+$|[-*+]\s|\d+\.\s|\|)/.test(line);

const stripInline = (text: string) =>
  text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');

/**
 * 筆記頁的 description：取第一個 H2 之前的第一個引言或段落。
 * 都沒有（例如只有清單與程式碼的速查筆記）時回傳 fallback。
 */
export function noteDescription(markdown: string, fallback: string): string {
  const lines = markdown.split('\n').map((line) => line.trim());
  let inFence = false;
  const collected: string[] = [];
  let quote = false;

  for (const line of lines) {
    if (line.startsWith('```')) {
      if (collected.length > 0) break;
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (/^#{2,}\s/.test(line)) break;

    const isQuote = line.startsWith('>');
    if (collected.length === 0) {
      if (isSkipped(line)) continue;
      quote = isQuote;
    } else if (isSkipped(line) || isQuote !== quote) {
      break;
    }
    collected.push(isQuote ? line.replace(/^>\s?/, '') : line);
  }

  const text = stripInline(collected.join(' ')).replace(/\s+/g, ' ').trim();
  if (!text) return fallback;
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}
