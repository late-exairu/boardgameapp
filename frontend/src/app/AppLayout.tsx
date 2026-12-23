import { Outlet } from 'react-router';
import styles from './AppLayout.module.css';
import { TabBar } from './TabBar';

export function AppLayout() {
  return (
    <div className={styles.layout}>
      <main className={styles.main}>
        <Outlet />
      </main>
      <TabBar />
    </div>
  );
}
