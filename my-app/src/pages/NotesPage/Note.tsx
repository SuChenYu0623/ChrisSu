import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MarkdownArticle } from '../../components/MarkdownArticle';
import { Breadcrumb } from './Breadcrumb';
import { TableOfContents } from '../../components/TableOfContents';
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

  const headings = useMemo(() => extractHeadings(text), [text]);

  if (!meta) {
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
        header={<Breadcrumb categoryLabel={meta.categoryLabel} noteTitle={meta.noteTitle} />}
      />
      <aside className={styles.tocColumn}>
        <TableOfContents headings={headings} />
      </aside>
    </div>
  );
}
