import { Link, useParams } from 'react-router';
import { NotFound } from '../../components/NotFound';
import { findCategory } from '../../data/projects';
import { ProjectList } from './ProjectList';
import styles from './ProjectsPage.module.css';

export function ProjectCategoryPage() {
  const { category: key } = useParams<{ category: string }>();
  const category = findCategory(key);

  if (!category) return <NotFound what="專案分類" to="/projects" label="回專案總覽" />;

  return (
    <div className={styles.listPage}>
      <nav aria-label="breadcrumb" className={styles.breadcrumb}>
        <Link to="/projects">專案</Link>
        <span aria-hidden className={styles.separator}>
          ·
        </span>
        <span aria-current="page" className={styles.current}>
          {category.label}
        </span>
      </nav>
      <h1 className={styles.title}>{category.label}</h1>
      <p className={styles.categoryDescription}>{category.description}</p>
      <ProjectList category={category} />
      {category.overviewNotePath && (
        <p className={styles.overviewLink}>
          <Link to={category.overviewNotePath}>總覽筆記 →</Link>
        </p>
      )}
    </div>
  );
}
