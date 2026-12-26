import GithubSlugger from 'github-slugger';

export type Heading = {
  id: string;
  text: string;
  level: 2 | 3;
  /** 標題在 markdown 原文的行號，從 1 起算 */
  line: number;
};

// CommonMark 的 HTML 區塊：這些標籤開頭的行會開啟區塊，直到空行才結束
const HTML_BLOCK_TAGS =
  'address|article|aside|blockquote|details|dialog|div|dl|dt|dd|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|section|summary|table|tbody|td|tfoot|th|thead|tr|ul';
const HTML_BLOCK_START = new RegExp(`^ {0,3}</?(?:${HTML_BLOCK_TAGS})(?:\\s|/?>|$)`, 'i');
// 整行只有一個標籤也算 HTML 區塊，但不能打斷段落
const HTML_LONE_TAG = /^ {0,3}<\/?[A-Za-z][^<>]*>\s*$/;

/** 把標題裡的行內格式符號去掉，只留顯示用的文字 */
function stripInline(text: string): string {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/\*([^*\s][^*]*?)\*/g, '$1');
}

/** 從 markdown 字串裡抽取 ## 與 ### 標題，回傳含 slug id 與行號的清單。 */
export function extractHeadings(md: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  // 照 CommonMark：圍欄以開啟時的字元與長度為準，同字元、長度不小於它且後面沒有內容才算關閉
  let fence: { char: string; length: number } | null = null;
  let inComment = false;
  let inHtmlBlock = false;
  let prevBlank = true;
  md.split('\n').forEach((raw, index) => {
    const text = raw.replace(/\r$/, '');
    const blank = !text.trim();
    const wasPrevBlank = prevBlank;
    prevBlank = blank;

    const f = /^\s*(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence) {
      if (f && f[1][0] === fence.char && f[1].length >= fence.length && !f[2].trim()) {
        fence = null;
      }
      return;
    }
    if (inComment) {
      if (text.includes('-->')) inComment = false;
      return;
    }
    if (inHtmlBlock) {
      if (blank) inHtmlBlock = false;
      return;
    }
    if (f && !(f[1][0] === '`' && f[2].includes('`'))) {
      fence = { char: f[1][0], length: f[1].length };
      return;
    }
    if (/^ {0,3}<!--/.test(text)) {
      inComment = !text.includes('-->');
      return;
    }
    if (HTML_BLOCK_START.test(text) || (wasPrevBlank && HTML_LONE_TAG.test(text))) {
      inHtmlBlock = true;
      return;
    }
    const m = /^(##|###)\s+(.+?)(?:\s+#+)?\s*$/.exec(text);
    if (!m) return;
    const display = stripInline(m[2]);
    const slug = slugger.slug(display);
    headings.push({
      // 標題只有符號時 slug 是空的（重複時是 -1、-2），改用行號當 id
      id: /^(-\d+)?$/.test(slug) ? `section-${index + 1}` : slug,
      text: display,
      level: m[1] === '##' ? 2 : 3,
      line: index + 1,
    });
  });
  return headings;
}
