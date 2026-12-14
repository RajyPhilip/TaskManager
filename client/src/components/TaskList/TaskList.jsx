import { useTasks } from '../../context/TaskContext';
import { TaskItem } from '../TaskItem/TaskItem';
import styles from './TaskList.module.css';

export function TaskList() {
  const {
    tasks,
    filteredTasks,
    paginatedTasks,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    loading,
    filter,
    categoryFilter,
    debouncedSearchQuery,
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
        <p className={styles.emptyText}>Add your first task to get started.</p>
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    const hasSearchOrCategory = debouncedSearchQuery.trim() || categoryFilter !== 'all';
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

  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredTasks.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className={styles.wrapper}>
      <ul className={styles.list}>
        {paginatedTasks.map((task) => (
          <TaskItem
            key={task._id}
            task={task}
            onToggle={toggleTask}
            onUpdate={updateTask}
            onDelete={deleteTask}
          />
        ))}
      </ul>

      <div className={styles.paginationBar} aria-label="Pagination">
        <span className={styles.pageInfo}>
          Showing <strong>{startIndex}</strong>–<strong>{endIndex}</strong> of{' '}
          <strong>{filteredTasks.length}</strong> task{filteredTasks.length === 1 ? '' : 's'}
        </span>

        {totalPages > 1 && (
          <div className={styles.pageButtons}>
            <button
              type="button"
              className={styles.pageBtn}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              Prev
            </button>

            {pageNumbers.map((page) => (
              <button
                key={page}
                type="button"
                className={`${styles.pageBtn} ${
                  page === currentPage ? styles.pageBtnActive : ''
                }`}
                onClick={() => setCurrentPage(page)}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              className={styles.pageBtn}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
