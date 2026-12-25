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
  let inCodeBlock = false;
  md.split('\n').forEach((text, index) => {
    if (/^\s*```/.test(text)) {
      inCodeBlock = !inCodeBlock;
      return;
    }
    if (inCodeBlock) return;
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
