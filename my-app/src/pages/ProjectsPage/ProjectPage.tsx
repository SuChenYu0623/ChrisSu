import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MarkdownArticle } from '../../components/MarkdownArticle';
import { TableOfContents } from '../../components/TableOfContents';
import { extractHeadings } from '../../lib/extractHeadings';
import { findProject, projectPath, sourceLabel } from '../../data/projects';
import styles from './ProjectsPage.module.css';

export function ProjectPage() {
  const { category: key, slug } = useParams<{ category: string; slug: string }>();
  const [text, setText] = useState('');
  const found = findProject(key, slug);

  useEffect(() => {
    let cancelled = false;
    if (!found) return;
    import(`./projects/${key}/${slug}.md?raw`)
      .then((module: { default: string }) => {
        if (!cancelled) setText(module.default);
      })
      .catch(() => {
        if (!cancelled) setText('');
      });
    return () => {
      cancelled = true;
    };
  }, [found, key, slug]);

  const headings = useMemo(() => extractHeadings(text), [text]);

  if (!found) {
    return (
      <div className={styles.notFound}>
        <p>找不到這個專案。</p>
      </div>
    );
  }

  const { category, project } = found;

  return (
    <div className={styles.projectLayout}>
      <MarkdownArticle
        text={text}
        headings={headings}
        header={
          <>
            <nav aria-label="breadcrumb" className={styles.breadcrumb}>
              <Link to="/projects">專案</Link>
              <span aria-hidden className={styles.separator}>
                ·
              </span>
              <Link to={projectPath(category.key)}>{category.label}</Link>
              <span aria-hidden className={styles.separator}>
                ·
              </span>
              <span aria-current="page" className={styles.current}>
                {project.title}
              </span>
            </nav>
            <p className={styles.projectMeta}>
              {sourceLabel[project.source]} · {project.period} · {project.tags.join(' · ')}
            </p>
          </>
        }
        footer={
          // 這一段由索引產生，不寫在 markdown 裡，公司專案才不會誤貼連結
          <section className={styles.github}>
            <h2 className={styles.githubTitle}>GitHub</h2>
            {project.githubUrl ? (
              <p>
                <a href={project.githubUrl} target="_blank" rel="noreferrer">
                  {project.githubUrl.replace('https://', '')}
                </a>
              </p>
            ) : (
              <p>公司專案，不提供程式碼。</p>
            )}
          </section>
        }
      />
      <aside className={styles.tocColumn}>
        <TableOfContents headings={headings} />
      </aside>
    </div>
  );
}
