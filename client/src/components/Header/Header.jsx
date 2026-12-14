import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LogOutIcon, MoonIcon, SunIcon } from '../Icons';
import styles from './Header.module.css';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, isGuest, isAuthenticated, logout } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <div className={styles.logo} aria-hidden="true">
            TF
          </div>
          <div>
            <h1 className={styles.title}>TaskFlow</h1>
            <p className={styles.subtitle}>Organize, prioritize, and ship</p>
          </div>
        </div>

        <div className={styles.actions}>
          {isAuthenticated && (
            <span
              className={styles.userBadge}
              title={isGuest ? 'Saved locally in browser' : `Synced to cloud (${user?.email})`}
            >
              <span
                className={`${styles.modeDot} ${isGuest ? styles.guestDot : ''}`}
                aria-hidden="true"
              />
              {isGuest ? 'Guest Mode' : user?.name}
            </span>
          )}

          <button
            type="button"
            className={styles.iconBtn}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>

          {isAuthenticated && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={logout}
              aria-label={isGuest ? 'Exit guest mode' : 'Sign out'}
            >
              <LogOutIcon />
              <span className={styles.logoutLabel}>{isGuest ? 'Sign In' : 'Logout'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
