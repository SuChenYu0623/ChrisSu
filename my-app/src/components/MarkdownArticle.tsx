import { isValidElement, useMemo, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import { Link } from 'react-router';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import type { Heading as HeadingInfo } from '../lib/extractHeadings';
import styles from './MarkdownArticle.module.css';

type Props = {
  text: string;
  /** extractHeadings(text) 的結果；標題 id 以它為唯一來源，和目錄一致 */
  headings: HeadingInfo[];
  /** 放在文章最上方的內容，例如麵包屑 */
  header?: ReactNode;
  /** 放在文章最下方的內容 */
  footer?: ReactNode;
};

/** 小標：tabIndex 讓目錄點擊後能把焦點移過來；旁邊的 # 是連到這一節的網址 */
function Heading({
  as: Tag,
  info,
  children,
}: {
  as: 'h2' | 'h3';
  info?: HeadingInfo;
  children: ReactNode;
}) {
  return (
    <Tag id={info?.id} className={styles[Tag]} tabIndex={-1}>
      {children}
      {info && (
        <a className={styles.anchor} href={`#${info.id}`} aria-label={`「${info.text}」的連結`}>
          #
        </a>
      )}
    </Tag>
  );
}

export function MarkdownArticle({ text, headings, header, footer }: Props) {
  // render 時用行號查表，重複 render 結果不變
  const byLine = useMemo(() => new Map(headings.map((h) => [h.line, h])), [headings]);

  return (
    <article className={styles.article}>
      {header}
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1 className={styles.h1}>{children}</h1>,
          h2: ({ node, children }) => (
            <Heading as="h2" info={byLine.get(node?.position?.start.line ?? 0)}>
              {children}
            </Heading>
          ),
          h3: ({ node, children }) => (
            <Heading as="h3" info={byLine.get(node?.position?.start.line ?? 0)}>
              {children}
            </Heading>
          ),
          a: ({ href, children }) => {
            // 站內連結交給 router：會帶上子路徑，也不會整頁重新載入
            if (href?.startsWith('/')) return <Link to={href}>{children}</Link>;
            const isExternal = href?.startsWith('http');
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
              >
                {children}
              </a>
            );
          },
          // 區塊 code 是 <pre><code>，行內 code 只有 <code>
          pre({ children }) {
            if (!isValidElement<{ className?: string; children?: unknown }>(children)) {
              return <pre>{children}</pre>;
            }
            const { className, children: code } = children.props;
            const lang = /language-(\S+)/.exec(className ?? '')?.[1] ?? 'text';
            return <CodeBlock lang={lang} code={String(code).replace(/\n$/, '')} />;
          },
          code: ({ children }) => <code className={styles.inlineCode}>{children}</code>,
        }}
      >
        {text}
      </Markdown>
      {footer}
    </article>
  );
}
