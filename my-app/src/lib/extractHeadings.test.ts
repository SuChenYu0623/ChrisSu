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
  it('重複呼叫結果相同', () => {
    const md = '## A\n## A';
    expect(extractHeadings(md)).toEqual(extractHeadings(md));
  });
});
