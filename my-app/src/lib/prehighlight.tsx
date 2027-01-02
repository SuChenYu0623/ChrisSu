import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { codeKey, readPre, type CodeHtml } from './codeBlocks';
import { highlight } from './shiki';

/**
 * build 時執行：把 markdown 裡每個程式碼區塊先上色。
 * 用頁面同一套解析找出區塊，語言與內容才會跟 CodeBlock 拿到的完全一樣。
 */
export async function prehighlight(text: string): Promise<CodeHtml> {
  const blocks: { lang: string; code: string }[] = [];
  renderToStaticMarkup(
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre({ children }) {
          const block = readPre(children);
          if (block) blocks.push(block);
          return null;
        },
      }}
    >
      {text}
    </Markdown>,
  );
  const entries = await Promise.all(
    blocks.map(async ({ lang, code }) => [codeKey(lang, code), await highlight(code, lang)]),
  );
  return Object.fromEntries(entries);
}
