import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { useTheme } from '../../context/ThemeContext';
import { LogOutIcon, MoonIcon, SunIcon, TaskManagerIcon } from '../Icons';
import styles from './Header.module.css';

function getInitials(name, isGuest) {
  if (isGuest) return 'G';
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, isGuest, isAuthenticated, logout } = useAuth();
  const { stats } = useTasks();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <div className={styles.logo} aria-hidden="true">
            <TaskManagerIcon />
          </div>
          <div>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>TaskFlow</h1>
              <span className={styles.versionTag}>Workspace</span>
            </div>
            <p className={styles.subtitle}>Plan clearly. Stay on track.</p>
          </div>
        </div>

        {isAuthenticated && (
          <div className={styles.statusStrip} aria-label="Task summary">
            <span className={styles.statChip}>
              Active <span className={styles.statValue}>{stats.active}</span>
            </span>
            <span className={styles.statChip}>
              Completed <span className={styles.statValue}>{stats.completed}</span>
            </span>
            <span
              className={`${styles.syncBadge} ${isGuest ? styles.syncBadgeGuest : ''}`}
              title={isGuest ? 'Saved on this device' : `Cloud sync active (${user?.email})`}
            >
              <span className={styles.syncDot} aria-hidden="true" />
              {isGuest ? 'Device Only' : 'Synced'}
            </span>
          </div>
        )}

        <div className={styles.actions}>
          {isAuthenticated && (
            <div
              className={styles.userPill}
              title={isGuest ? 'Guest Mode (Saved on this device)' : `${user?.name} (${user?.email})`}
            >
              <span className={styles.avatar} aria-hidden="true">
                {getInitials(user?.name, isGuest)}
              </span>
              <span className={styles.userName}>{isGuest ? 'Guest' : user?.name}</span>
            </div>
          )}

          <button
            type="button"
            className={styles.actionBtn}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            <span className={styles.btnLabel}>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          {isAuthenticated && (
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.logoutBtn}`}
              onClick={logout}
              aria-label={isGuest ? 'Exit guest mode' : 'Sign out'}
            >
              <LogOutIcon />
              <span className={styles.btnLabel}>{isGuest ? 'Sign In' : 'Logout'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
