import { describe, expect, it } from 'vitest';
import { noteDescription } from './noteDescription';

describe('noteDescription', () => {
  it('取 H1 之後的引言', () => {
    const md = '# 標題\n\n> 用 **LLM** 做告警與素材生成。\n\n## 背景\n\n內文';
    expect(noteDescription(md, '備用')).toBe('用 LLM 做告警與素材生成。');
  });

  it('沒有引言時取第一段，段落內的換行併成空白', () => {
    const md = '# 標題\n\n第一行\n第二行，含 `code` 與 [連結](https://example.com)。\n\n第二段';
    expect(noteDescription(md, '備用')).toBe('第一行 第二行，含 code 與 連結。');
  });

  it('第一個 H2 之前沒有引言也沒有段落時用備用文字', () => {
    const md = '# 標題\n\n---\n\n## 字串\n\n這段在小標之後，不算。';
    expect(noteDescription(md, '標題｜速查筆記')).toBe('標題｜速查筆記');
  });

  it('清單、表格、程式碼區塊不算段落', () => {
    const md = '# 標題\n\n- 項目\n\n| a | b |\n|---|---|\n\n```text\ncode\n```\n\n## 小標';
    expect(noteDescription(md, '備用')).toBe('備用');
  });

  it('超過 120 字時截斷並加上刪節號', () => {
    const result = noteDescription(`# 標題\n\n${'字'.repeat(200)}`, '備用');
    expect(result).toBe(`${'字'.repeat(120)}…`);
  });

  it('空字串用備用文字', () => {
    expect(noteDescription('', '備用')).toBe('備用');
  });
});
