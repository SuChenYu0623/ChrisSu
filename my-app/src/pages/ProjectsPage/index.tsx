import { Outlet } from 'react-router';
import styles from './ProjectsPage.module.css';

export default function ProjectsPage() {
  return (
    <main className={styles.page}>
      <Outlet />
    </main>
  );
}
