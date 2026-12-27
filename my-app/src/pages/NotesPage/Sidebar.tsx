import { useMemo, useRef, useState } from 'react';
import { NavLink } from 'react-router';
import type { NoteCategory } from '../../types';
import { findSnippet, type Snippet } from '../../lib/noteSearch';
import { loadNoteTexts } from './loadNoteTexts';
import styles from './NotesPage.module.css';

type Props = { categories: NoteCategory[] };

type FoundNote = NoteCategory['notes'][number] & { snippet: Snippet | null };
type FoundCategory = Omit<NoteCategory, 'notes'> & { notes: FoundNote[] };

export function Sidebar({ categories }: Props) {
  const [query, setQuery] = useState('');
  // 筆記原文，點進搜尋框才載入；載入前只比對標題
  const [texts, setTexts] = useState<Record<string, string> | null>(null);
  const requested = useRef(false);

  const loadTexts = () => {
    if (requested.current) return;
    requested.current = true;
    loadNoteTexts()
      .then(setTexts)
      .catch(() => {
        requested.current = false;
      });
  };

  const filtered = useMemo<FoundCategory[]>(() => {
    const q = query.trim().toLowerCase();
    return categories
      .map((cat) => ({
        ...cat,
        notes: cat.notes
          .map((n) => ({
            ...n,
            snippet: q ? findSnippet(texts?.[`${cat.key}/${n.slug}`] ?? '', q) : null,
          }))
          .filter((n) => !q || n.snippet || n.title.toLowerCase().includes(q)),
      }))
      .filter((cat) => cat.notes.length > 0);
  }, [categories, query, texts]);

  return (
    <aside className={styles.sidebar}>
      <input
        type="search"
        className={styles.search}
        placeholder="搜尋筆記..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={loadTexts}
        aria-label="搜尋筆記"
      />
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>找不到符合的筆記</div>
      ) : (
        filtered.map((category) => (
          <SidebarSection key={category.key} category={category} forceExpanded={!!query} />
        ))
      )}
    </aside>
  );
}

function SidebarSection({
  category,
  forceExpanded,
}: {
  category: FoundCategory;
  forceExpanded: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const isCollapsed = !forceExpanded && collapsed;

  return (
    <div className={styles.section}>
      <button
        type="button"
        className={styles.sectionHeader}
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!isCollapsed}
      >
        <span>{category.label}</span>
        <span aria-hidden>{isCollapsed ? '▸' : '▾'}</span>
      </button>
      {!isCollapsed && (
        <ul className={styles.noteList}>
          {category.notes.map((note) => (
            <li key={note.slug}>
              <NavLink
                to={`/notes/${category.key}/${note.slug}`}
                className={({ isActive }) =>
                  isActive ? `${styles.noteLink} ${styles.noteLinkActive}` : styles.noteLink
                }
                title={note.title}
              >
                {note.sidebarLabel ?? note.title}
              </NavLink>
              {note.snippet && (
                <p className={styles.noteSnippet}>
                  {note.snippet.before}
                  <mark>{note.snippet.match}</mark>
                  {note.snippet.after}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
