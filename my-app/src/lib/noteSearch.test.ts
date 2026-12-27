import { describe, expect, it } from 'vitest';
import { findSnippet } from './noteSearch';

describe('findSnippet', () => {
  it('回傳關鍵字與前後文', () => {
    expect(findSnippet('# 標題\n\n失敗時以 retry 佇列重新排入。', 'retry')).toEqual({
      before: '失敗時以 ',
      match: 'retry',
      after: ' 佇列重新排入。',
    });
  });

  it('不分大小寫，match 保留原文的大小寫', () => {
    expect(findSnippet('# t\n\n使用 Playwright 開頁面', 'playwright')?.match).toBe('Playwright');
  });

  it('找不到時回傳 null', () => {
    expect(findSnippet('# t\n\n內文', '沒有')).toBeNull();
  });

  it('空白的查詢回傳 null', () => {
    expect(findSnippet('# t\n\n內文', '  ')).toBeNull();
  });

  it('不比對第一個 H1，標題由呼叫端另外比對', () => {
    expect(findSnippet('# 爬蟲筆記\n\n內文', '爬蟲')).toBeNull();
  });

  it('去掉 markdown 符號並把換行併成一個空白', () => {
    expect(findSnippet('# t\n\n## 小標\n\n- **重點**：用 `curl`\n抓資料', 'curl')).toEqual({
      before: '小標 重點：用 ',
      match: 'curl',
      after: ' 抓資料',
    });
  });

  it('前後文過長時截斷並加上刪節號', () => {
    const text = `# t\n\n${'前'.repeat(50)}關鍵${'後'.repeat(50)}`;
    const snippet = findSnippet(text, '關鍵')!;
    expect(snippet.before).toBe(`…${'前'.repeat(12)}`);
    expect(snippet.after).toBe(`${'後'.repeat(24)}…`);
  });

  it('連結只留文字，不比對網址', () => {
    const text = '# t\n\n參考 [官方文件](https://example.com/secret-path) 的說明';
    expect(findSnippet(text, 'secret-path')).toBeNull();
    expect(findSnippet(text, '官方文件')?.before).toBe('參考 ');
  });
});
