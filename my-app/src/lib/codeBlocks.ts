import { isValidElement, type ReactNode } from 'react';

/** 「語言 + 內容」對應到上色後的 HTML */
export type CodeHtml = Record<string, string>;

export const codeKey = (lang: string, code: string) => `${lang}\n${code}`;

/** react-markdown 的區塊 code 是 <pre><code className="language-x">；讀出語言與內容，不是這種結構時回傳 null */
export function readPre(children: ReactNode): { lang: string; code: string } | null {
  if (!isValidElement<{ className?: string; children?: unknown }>(children)) return null;
  const { className, children: code } = children.props;
  return {
    lang: /language-(\S+)/.exec(className ?? '')?.[1] ?? 'text',
    code: String(code).replace(/\n$/, ''),
  };
}
