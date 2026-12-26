import { Link } from 'react-router-dom';
import { projectCategories, projectPath } from '../../data/projects';
import { ProjectList } from './ProjectList';
import styles from './ProjectsPage.module.css';

export function ProjectsLanding() {
  return (
    <div className={styles.listPage}>
      <h1 className={styles.title}>專案</h1>
      {projectCategories.map((category) => (
        <section key={category.key} className={styles.categorySection}>
          <h2 className={styles.categoryTitle}>
            <Link to={projectPath(category.key)}>{category.label}</Link>
          </h2>
          <p className={styles.categoryDescription}>{category.description}</p>
          <ProjectList category={category} />
        </section>
      ))}
    </div>
  );
}
