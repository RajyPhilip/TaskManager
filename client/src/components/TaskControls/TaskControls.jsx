import { useTasks } from '../../context/TaskContext';
import { CATEGORIES } from '../../utils/taskHelpers';
import { SearchIcon } from '../Icons';
import styles from './TaskControls.module.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
];

export function TaskControls() {
  const {
    stats,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    clearCompleted,
  } = useTasks();

  const counts = {
    all: stats.total,
    active: stats.active,
    completed: stats.completed,
  };

  return (
    <section className={styles.controls} aria-label="Task filters and sorting">
      <div className={styles.topRow}>
        <div className={styles.filterGroup} role="tablist" aria-label="Filter tasks by status">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={filter === item.key}
              className={`${styles.filterBtn} ${
                filter === item.key ? styles.filterBtnActive : ''
              }`}
              onClick={() => setFilter(item.key)}
            >
              <span>{item.label}</span>
              <span className={styles.count}>({counts[item.key]})</span>
            </button>
          ))}
        </div>

        {stats.completed > 0 && (
          <button type="button" className={styles.clearBtn} onClick={clearCompleted}>
            Clear Completed ({stats.completed})
          </button>
        )}
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>
            <SearchIcon />
          </span>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search tasks, categories, or tags..."
            aria-label="Search tasks"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className={styles.select}
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className={styles.select}
          aria-label="Sort tasks"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="dueDate">Sort: Due Date</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>
    </section>
  );
}
