import { Link } from 'react-router-dom';
import { projectPath, sourceLabel } from '../../data/projects';
import type { ProjectCategory } from '../../types';
import styles from './ProjectsPage.module.css';

type Props = { category: ProjectCategory };

export function ProjectList({ category }: Props) {
  return (
    <ul className={styles.projectList}>
      {category.projects.map((project) => (
        <li key={project.slug}>
          <Link to={projectPath(category.key, project.slug)} className={styles.projectItem}>
            <span className={styles.projectItemTitle}>{project.title}</span>
            <span className={styles.projectItemMeta}>
              {sourceLabel[project.source]} · {project.period} · {project.tags.join(' · ')}
            </span>
            <span className={styles.projectItemSummary}>{project.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
