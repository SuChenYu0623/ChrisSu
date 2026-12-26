import { earlyProjects, projects } from '../../data/profile';
import { ProjectCard } from './ProjectCard';
import styles from './IntroductionPage.module.css';

export function Projects() {
  return (
    <section id="projects" className={styles.section}>
      <h2 className={styles.sectionLabel}>Projects</h2>
      <div className={styles.projectsList}>
        {projects.map((project) => (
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
