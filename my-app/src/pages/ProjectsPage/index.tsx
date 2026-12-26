import { Routes, Route } from 'react-router-dom';
import { ProjectsLanding } from './ProjectsLanding';
import { ProjectCategoryPage } from './ProjectCategoryPage';
import { ProjectPage } from './ProjectPage';
import styles from './ProjectsPage.module.css';

export default function ProjectsPage() {
  return (
    <main className={styles.page}>
      <Routes>
        <Route index element={<ProjectsLanding />} />
        <Route path=":category" element={<ProjectCategoryPage />} />
        <Route path=":category/:slug" element={<ProjectPage />} />
      </Routes>
    </main>
  );
}
