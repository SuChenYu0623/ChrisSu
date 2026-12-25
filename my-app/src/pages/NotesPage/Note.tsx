import { isValidElement, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import { Breadcrumb } from './Breadcrumb';
import { TableOfContents } from './TableOfContents';
import { extractHeadings } from '../../lib/extractHeadings';
import { noteCategories } from '../../data/notes';
import styles from './NotesPage.module.css';

function findNoteMeta(category?: string, slug?: string) {
  if (!category || !slug) return null;
  const cat = noteCategories.find((c) => c.key === category);
  if (!cat) return null;
  const note = cat.notes.find((n) => n.slug === slug);
  if (!note) return null;
  return { categoryLabel: cat.label, noteTitle: note.title };
}

export function Note() {
  const { category, slug } = useParams<{ category: string; slug: string }>();
  const [text, setText] = useState('');
  const meta = findNoteMeta(category, slug);

  useEffect(() => {
    let cancelled = false;
    if (!category || !slug) return;
    import(`./notes/${category}/${slug}.md?raw`)
      .then((module: { default: string }) => {
        if (!cancelled) setText(module.default);
      })
      .catch(() => {
        if (!cancelled) setText('');
      });
    return () => {
      cancelled = true;
    };
  }, [category, slug]);

  // 標題 id 以 extractHeadings 為唯一來源，render 時用行號查表，重複 render 結果不變
  const { headings, idByLine } = useMemo(() => {
    const h = extractHeadings(text);
    return { headings: h, idByLine: new Map(h.map((item) => [item.line, item.id])) };
  }, [text]);

  if (!meta) {
    return (
      <div className={styles.notFound}>
        <p>找不到這篇筆記。</p>
      </div>
    );
  }

  return (
    <div className={styles.noteLayout}>
      <article className={styles.article}>
        <Breadcrumb categoryLabel={meta.categoryLabel} noteTitle={meta.noteTitle} />
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => <h1 className={styles.h1}>{children}</h1>,
            h2: ({ node, children }) => (
              <h2 id={idByLine.get(node?.position?.start.line ?? 0)} className={styles.h2}>
                {children}
              </h2>
            ),
            h3: ({ node, children }) => (
              <h3 id={idByLine.get(node?.position?.start.line ?? 0)} className={styles.h3}>
                {children}
              </h3>
            ),
            a: ({ href, children }) => {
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
              const lang = /language-(\w+)/.exec(className ?? '')?.[1] ?? 'text';
              return <CodeBlock lang={lang} code={String(code).replace(/\n$/, '')} />;
            },
            code: ({ children }) => <code className={styles.inlineCode}>{children}</code>,
          }}
        >
          {text}
        </Markdown>
      </article>
      <aside className={styles.tocColumn}>
        <TableOfContents headings={headings} />
      </aside>
    </div>
  );
}
