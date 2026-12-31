import { Outlet } from 'react-router';
import styles from './PhotoPage.module.css';

export default function PhotoPage() {
  return (
    <div className={styles.page}>
      <Outlet />
    </div>
  );
}
