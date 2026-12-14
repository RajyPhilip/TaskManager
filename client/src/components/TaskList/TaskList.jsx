import { useTasks } from '../../context/TaskContext';
import { TaskItem } from '../TaskItem/TaskItem';
import styles from './TaskList.module.css';

export function TaskList() {
  const {
    tasks,
    filteredTasks,
    loading,
    filter,
    categoryFilter,
    searchQuery,
    toggleTask,
    updateTask,
    deleteTask,
  } = useTasks();

  if (loading && tasks.length === 0) {
    return <div className={styles.loading}>Loading your tasks...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className={styles.empty}>
        <h3 className={styles.emptyTitle}>No tasks yet</h3>
        <p className={styles.emptyText}>
          Add your first task above to get started.
        </p>
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    const hasSearchOrCategory = searchQuery.trim() || categoryFilter !== 'all';
    return (
      <div className={styles.empty}>
        <h3 className={styles.emptyTitle}>No matching tasks</h3>
        <p className={styles.emptyText}>
          {hasSearchOrCategory
            ? 'Try adjusting your search query or category filter.'
            : `You have no ${filter} tasks right now.`}
        </p>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {filteredTasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onToggle={toggleTask}
          onUpdate={updateTask}
          onDelete={deleteTask}
        />
      ))}
    </ul>
  );
}
