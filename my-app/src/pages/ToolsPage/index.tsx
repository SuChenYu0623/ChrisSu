import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { tools } from '../../data/tools';
import styles from './ToolsPage.module.css';

export default function ToolsPage() {
  return (
    <div className={styles.page}>
      <Sidebar tools={tools} />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
