import { useMemo, type ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { Link } from 'react-router';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import { codeKey, readPre, type CodeHtml } from '../lib/codeBlocks';
import { goToHeading } from '../lib/goToHeading';
import type { Heading as HeadingInfo } from '../lib/extractHeadings';
import styles from './MarkdownArticle.module.css';

type Props = {
  text: string;
  /** extractHeadings(text) 的結果；標題 id 以它為唯一來源，和目錄一致 */
  headings: HeadingInfo[];
  /** build 時先上色好的程式碼；沒有時由瀏覽器端上色 */
  codeHtml?: CodeHtml;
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
        <a
          className={styles.anchor}
          href={`#${info.id}`}
          aria-label={`「${info.text}」的連結`}
          onClick={(event) => {
            event.preventDefault();
            goToHeading(info.id);
          }}
        >
          #
        </a>
      )}
    </Tag>
  );
}

export function MarkdownArticle({ text, headings, codeHtml, header, footer }: Props) {
  // render 時用行號查表，重複 render 結果不變
  const byLine = useMemo(() => new Map(headings.map((h) => [h.line, h])), [headings]);

  // react-markdown 把這些函式當成元件型別：每次 render 都給新的函式，小標與程式碼區塊就會被重新掛載
  const components = useMemo<Components>(
    () => ({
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
        const block = readPre(children);
        if (!block) return <pre>{children}</pre>;
        return (
          <CodeBlock
            lang={block.lang}
            code={block.code}
            initialHtml={codeHtml?.[codeKey(block.lang, block.code)]}
          />
        );
      },
      code: ({ children }) => <code className={styles.inlineCode}>{children}</code>,
    }),
    [byLine, codeHtml],
  );

  return (
    <article className={styles.article}>
      {header}
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {text}
      </Markdown>
      {footer}
    </article>
  );
}
