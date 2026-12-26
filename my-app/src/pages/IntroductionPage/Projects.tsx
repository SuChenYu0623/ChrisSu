import { Link } from 'react-router-dom';
import { earlyProjects, otherProjects } from '../../data/profile';
import { projectCategories, projectPath } from '../../data/projects';
import { ProjectCard } from './ProjectCard';
import styles from './IntroductionPage.module.css';

export function Projects() {
  return (
    <section id="projects" className={styles.section}>
      <div className={styles.projectsHeader}>
        <h2 className={styles.sectionLabel}>Projects</h2>
        <Link to="/projects" className={styles.projectsAll}>
          全部專案 →
        </Link>
      </div>
      <div className={styles.projectsList}>
        {projectCategories.map((category) => (
          <article key={category.key} className={styles.projectCard}>
            <div className={styles.projectMain}>
              <h3 className={styles.projectTitle}>
                <Link to={projectPath(category.key)} className={styles.projectTitleLink}>
                  {category.label}
                  <span aria-hidden> →</span>
                </Link>
              </h3>
              <p className={styles.projectTags}>{category.tags.join(' · ')}</p>
              <p className={styles.projectDescription}>{category.description}</p>
              <p className={styles.projectCount}>{category.projects.length} 個專案</p>
            </div>
          </article>
        ))}
        {otherProjects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
      <h3 className={styles.projectsSubLabel}>早期作品</h3>
      <div className={`${styles.projectsList} ${styles.projectsListCompact}`}>
        {earlyProjects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  );
}
