import { describe, expect, it } from 'vitest';
import { legacyHashToPath } from './legacyHash';

describe('legacyHashToPath', () => {
  it('舊的 hash 路徑轉成新路徑，帶結尾斜線', () => {
    expect(legacyHashToPath('#/projects/ai-applications/due-diligence-ai')).toBe(
      'projects/ai-applications/due-diligence-ai/',
    );
    expect(legacyHashToPath('#/notes')).toBe('notes/');
  });

  it('舊首頁轉到站台根目錄', () => {
    expect(legacyHashToPath('#/introduction')).toBe('');
    expect(legacyHashToPath('#/')).toBe('');
  });

  it('保留 query string', () => {
    expect(legacyHashToPath('#/photos/orange-cat-daily-1?photo=2')).toBe(
      'photos/orange-cat-daily-1/?photo=2',
    );
  });

  it('已經有結尾斜線時不重複', () => {
    expect(legacyHashToPath('#/notes/work/ai-applications/')).toBe('notes/work/ai-applications/');
  });

  it('不是舊路徑的 hash 不處理', () => {
    expect(legacyHashToPath('')).toBeNull();
    expect(legacyHashToPath('#')).toBeNull();
    expect(legacyHashToPath('#section-1')).toBeNull();
  });

  it('函式可以轉成字串放進行內 script 執行', () => {
    const run = new Function(`return (${legacyHashToPath.toString()})('#/notes/work')`);
    expect(run()).toBe('notes/work/');
  });
});
