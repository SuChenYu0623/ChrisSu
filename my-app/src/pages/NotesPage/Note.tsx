import { useMemo } from 'react';
import { useParams } from 'react-router';
import { MarkdownArticle } from '../../components/MarkdownArticle';
import { Breadcrumb } from './Breadcrumb';
import { TableOfContents } from '../../components/TableOfContents';
import type { CodeHtml } from '../../lib/codeBlocks';
import { extractHeadings } from '../../lib/extractHeadings';
import { findNote } from '../../data/notes';
import styles from './NotesPage.module.css';

export function Note({ text, codeHtml }: { text: string; codeHtml?: CodeHtml }) {
  const { category, slug } = useParams<{ category: string; slug: string }>();
  const found = findNote(category, slug);

  const headings = useMemo(() => extractHeadings(text), [text]);

  if (!found) {
    return (
      <div className={styles.notFound}>
        <p>找不到這篇筆記。</p>
      </div>
    );
  }

  return (
    <div className={styles.noteLayout}>
      <MarkdownArticle
        text={text}
        headings={headings}
        codeHtml={codeHtml}
        header={<Breadcrumb categoryLabel={found.category.label} noteTitle={found.note.title} />}
      />
      <aside className={styles.tocColumn}>
        <TableOfContents headings={headings} />
      </aside>
    </div>
  );
}
