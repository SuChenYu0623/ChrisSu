import GithubSlugger from 'github-slugger';

export type Heading = {
  id: string;
  text: string;
  level: 2 | 3;
  /** 標題在 markdown 原文的行號，從 1 起算 */
  line: number;
};

/** 從 markdown 字串裡抽取 ## 與 ### 標題，回傳含 slug id 與行號的清單。 */
export function extractHeadings(md: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  // 照 CommonMark：圍欄以開啟時的字元與長度為準，同字元、長度不小於它且後面沒有內容才算關閉
  let fence: { char: string; length: number } | null = null;
  md.split('\n').forEach((text, index) => {
    const f = /^\s*(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence) {
      if (f && f[1][0] === fence.char && f[1].length >= fence.length && !f[2].trim()) {
        fence = null;
      }
      return;
    }
    if (f && !(f[1][0] === '`' && f[2].includes('`'))) {
      fence = { char: f[1][0], length: f[1].length };
      return;
    }
    const m = /^(##|###)\s+(.+?)\s*$/.exec(text);
    if (!m) return;
    headings.push({
      id: slugger.slug(m[2]),
      text: m[2],
      level: m[1] === '##' ? 2 : 3,
      line: index + 1,
    });
  });
  return headings;
}
