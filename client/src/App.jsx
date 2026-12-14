import { AuthForm } from './components/Auth/AuthForm';
import { Header } from './components/Header/Header';
import { TaskControls } from './components/TaskControls/TaskControls';
import { TaskForm } from './components/TaskForm/TaskForm';
import { TaskList } from './components/TaskList/TaskList';
import { useAuth } from './context/AuthContext';
import { useTasks } from './context/TaskContext';
import styles from './App.module.css';

function TaskDashboard() {
  const { error, dismissError } = useTasks();

  return (
    <main className={styles.main}>
      <TaskForm />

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
