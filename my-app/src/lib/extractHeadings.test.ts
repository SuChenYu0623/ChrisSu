import { describe, expect, it } from 'vitest';
import { extractHeadings } from './extractHeadings';

describe('extractHeadings', () => {
  it('抽出 ## 與 ###，帶 1 起算的行號', () => {
    expect(extractHeadings('# 標題\n\n## 基本指令\n內文\n### 細節')).toEqual([
      { id: '基本指令', text: '基本指令', level: 2, line: 3 },
      { id: '細節', text: '細節', level: 3, line: 5 },
    ]);
  });
  it('同名標題的 id 依序加上 -1、-2', () => {
    const ids = extractHeadings('## A\n## A\n## A').map((h) => h.id);
    expect(ids).toEqual(['a', 'a-1', 'a-2']);
  });
  it('code block 裡的 ## 不算標題，也不影響後面的 id', () => {
    expect(extractHeadings('```\n## A\n```\n## A')).toEqual([
      { id: 'a', text: 'A', level: 2, line: 4 },
    ]);
  });
  it('縮排在清單裡的 code block 也會跳過', () => {
    expect(extractHeadings('- code\n  ```\n## X\n  ```\n## Y').map((h) => h.text)).toEqual(['Y']);
  });
  it('~~~ 圍欄裡的 ## 不算標題', () => {
    expect(extractHeadings('~~~\n## A\n~~~\n## B').map((h) => h.text)).toEqual(['B']);
  });
  it('四個反引號的圍欄不會被裡面的三個反引號關閉', () => {
    const md = '````\n```\n## inner\n```\n````\n## outer';
    expect(extractHeadings(md).map((h) => h.text)).toEqual(['outer']);
  });
  it('行首的行內三反引號不算開啟圍欄', () => {
    expect(extractHeadings('```code``` 是行內寫法\n## A').map((h) => h.text)).toEqual(['A']);
  });
  it('重複呼叫結果相同', () => {
    const md = '## A\n## A';
    expect(extractHeadings(md)).toEqual(extractHeadings(md));
  });
  it('目錄文字去掉行內格式的符號', () => {
    const md = '## 用 `git rebase` 整理\n## **重點**與*補充*\n## 見[文件](https://a.b/c)';
    expect(extractHeadings(md).map((h) => h.text)).toEqual([
      '用 git rebase 整理',
      '重點與補充',
      '見文件',
    ]);
  });
  it('snake_case 的底線不會被當成斜體去掉', () => {
    expect(extractHeadings('## user_id 與 order_id')[0].text).toBe('user_id 與 order_id');
  });
  it('結尾的關閉井號不算標題文字', () => {
    expect(extractHeadings('## Title ##')[0]).toMatchObject({ id: 'title', text: 'Title' });
  });
  it('標題只有符號時仍有可用的 id', () => {
    const headings = extractHeadings('## ???\n## !!!');
    expect(headings.map((h) => h.id)).toEqual(['section-1', 'section-2']);
  });
  it('HTML 區塊裡的 ## 不算標題，空行之後恢復', () => {
    const md = '<details>\n## 裡面\n</details>\n\n## 外面';
    expect(extractHeadings(md).map((h) => h.text)).toEqual(['外面']);
  });
  it('HTML 註解裡的 ## 不算標題', () => {
    const md = '<!--\n## 註解\n-->\n## 正文';
    expect(extractHeadings(md).map((h) => h.text)).toEqual(['正文']);
  });
  it('段落裡以行內標籤開頭的行不會吃掉後面的標題', () => {
    expect(extractHeadings('文字\n<b>粗體</b> 接著\n## A').map((h) => h.text)).toEqual(['A']);
  });
});
