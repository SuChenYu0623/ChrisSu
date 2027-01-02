import { describe, expect, it } from 'vitest';
import * as noteRoute from './note';
import * as projectRoute from './project';

// 執行時不能依賴 .data 檔：GitHub Pages 會把網址轉成有結尾斜線的版本，
// React Router 對這種網址抓的是另一個檔名，build 沒有產生。
const serverLoader = () => {
  throw new Error('不應該呼叫 serverLoader');
};
const args = (params: Record<string, string>) => ({ params, serverLoader }) as never;

describe('筆記頁的資料載入', () => {
  const params = { category: 'work', slug: 'ai-applications' };

  it('clientLoader 自己讀內文，不抓 .data 檔', async () => {
    const { text } = await noteRoute.clientLoader(args(params));
    expect(text).toContain('# AI 應用');
  });

  it('不存在的筆記回傳空字串，交給頁面顯示找不到', async () => {
    expect(await noteRoute.clientLoader(args({ category: 'work', slug: 'nope' }))).toEqual({
      text: '',
    });
  });

  it('build 時的 loader 讀得到內文', async () => {
    expect((await noteRoute.loader(args(params))).text).toContain('# AI 應用');
  });

  it('build 時讀不到檔案就丟錯，不產生空白頁', async () => {
    await expect(noteRoute.loader(args({ category: 'work', slug: 'nope' }))).rejects.toThrow(
      'work/nope',
    );
  });
});

describe('專案頁的資料載入', () => {
  const params = { category: 'ai-applications', slug: 'due-diligence-ai' };

  it('clientLoader 自己讀內文，不抓 .data 檔', async () => {
    const { text } = await projectRoute.clientLoader(args(params));
    expect(text).toContain('# 企業盡調平台的名片辨識與報告');
  });

  it('不存在的專案回傳空字串，交給頁面顯示找不到', async () => {
    expect(
      await projectRoute.clientLoader(args({ category: 'ai-applications', slug: 'nope' })),
    ).toEqual({ text: '' });
  });

  it('build 時的 loader 連同上色後的程式碼一起回傳', async () => {
    const { text, codeHtml } = await projectRoute.loader(args(params));
    expect(text).toContain('```');
    expect(Object.values(codeHtml).join('')).toContain('class="shiki');
  });

  it('build 時讀不到檔案就丟錯，不產生空白頁', async () => {
    await expect(
      projectRoute.loader(args({ category: 'ai-applications', slug: 'nope' })),
    ).rejects.toThrow('ai-applications/nope');
  });
});
