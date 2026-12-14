import { AuthForm } from './components/Auth/AuthForm';
import { Header } from './components/Header/Header';
import { TaskControls } from './components/TaskControls/TaskControls';
import { TaskForm } from './components/TaskForm/TaskForm';
import { TaskList } from './components/TaskList/TaskList';
import { useAuth } from './context/AuthContext';
import { useTasks } from './context/TaskContext';
import styles from './App.module.css';

function TaskDashboard() {
  const { error, dismissError, stats } = useTasks();
  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <main className={styles.main}>
      <aside className={styles.sidebar} aria-label="Task overview and creation">
        <section className={styles.summaryCard} aria-label="Progress summary">
          <div className={styles.summaryHeader}>
            <h2 className={styles.summaryTitle}>Overview</h2>
            <span className={styles.summaryPct}>{completionPct}% done</span>
          </div>

          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Task completion progress"
          >
            <div className={styles.progressFill} style={{ width: `${completionPct}%` }} />
          </div>

          <div className={styles.statGrid}>
            <div className={styles.statTile}>
              <span className={styles.statNumber}>{stats.total}</span>
              <span className={styles.statLabel}>Total</span>
            </div>
            <div className={styles.statTile}>
              <span className={styles.statNumber}>{stats.active}</span>
              <span className={styles.statLabel}>Active</span>
            </div>
            <div className={styles.statTile}>
              <span className={styles.statNumber}>{stats.completed}</span>
              <span className={styles.statLabel}>Done</span>
            </div>
          </div>
        </section>

        <TaskForm />
      </aside>

      <section className={styles.workspace} aria-label="Task list">
        {error && (
          <div className={styles.errorBanner} role="alert">
            <span>{error}</span>
            <button
              type="button"
              className={styles.dismissBtn}
              onClick={dismissError}
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}

        <TaskControls />
        <TaskList />
      </section>
    </main>
  );
}

export default function App() {
  const { isAuthenticated, initializing } = useAuth();

  return (
    <>
      <Header />
      {initializing ? (
        <div className={styles.initializing}>Checking session...</div>
      ) : isAuthenticated ? (
        <TaskDashboard />
      ) : (
        <AuthForm />
      )}
    </>
  );
}
