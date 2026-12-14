import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { tasksApi } from '../services/api';
import { getTasksStorageKey, safeGetItem, safeSetItem } from '../utils/storage';
import { filterAndSortTasks } from '../utils/taskHelpers';
import { useAuth } from './AuthContext';

export const PAGE_SIZE = 10;

const TaskContext = createContext(null);

function generateLocalId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `local_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function TaskProvider({ children }) {
  const { user, isGuest, isAuthenticated } = useAuth();
  const storageKey = getTasksStorageKey(user?.id);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Reset to page 1 when filters or debounced search change
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, categoryFilter, sortBy, debouncedSearchQuery]);

  // Load tasks on auth state change
  useEffect(() => {
    if (!isAuthenticated) {
      setTasks([]);
      return;
    }

    const cached = safeGetItem(storageKey, []);
    setTasks(Array.isArray(cached) ? cached : []);

    if (isGuest || !user) {
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    tasksApi
      .getAll()
      .then((res) => {
        if (!active) return;
        const fetched = Array.isArray(res.tasks) ? res.tasks : [];
        setTasks(fetched);
        safeSetItem(storageKey, fetched);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to sync tasks with server. Showing cached tasks.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isGuest, user, storageKey]);

  // Persist tasks to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated) {
      safeSetItem(storageKey, tasks);
    }
  }, [tasks, isAuthenticated, storageKey]);

  const addTask = useCallback(
    async ({ title, priority = 'medium', dueDate = null, category = 'General', tags = [] }) => {
      setError('');
      const cleanTitle = title.trim();

      if (isGuest || !user) {
        const localTask = {
          _id: generateLocalId(),
          title: cleanTitle,
          completed: false,
          priority,
          dueDate: dueDate || null,
          category: category || 'General',
          tags,
          createdAt: new Date().toISOString(),
        };
        setTasks((prev) => [localTask, ...prev]);
        return true;
      }

      try {
        const res = await tasksApi.create({
          title: cleanTitle,
          priority,
          dueDate: dueDate || null,
          category: category || 'General',
          tags,
        });
        setTasks((prev) => [res.task, ...prev]);
        return true;
      } catch (err) {
        setError(err.message || 'Failed to add task.');
        return false;
      }
    },
    [isGuest, user]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      setError('');
      const previous = tasks;

      setTasks((prev) =>
        prev.map((task) => (task._id === taskId ? { ...task, ...updates } : task))
      );

      if (isGuest || !user) {
        return true;
      }

      try {
        const res = await tasksApi.update(taskId, updates);
        setTasks((prev) =>
          prev.map((task) => (task._id === taskId ? res.task : task))
        );
        return true;
      } catch (err) {
        setTasks(previous);
        setError(err.message || 'Failed to update task.');
        return false;
      }
    },
    [tasks, isGuest, user]
  );

  const toggleTask = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t._id === taskId);
      if (!target) return false;
      return updateTask(taskId, { completed: !target.completed });
    },
    [tasks, updateTask]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      setError('');
      const previous = tasks;
      setTasks((prev) => prev.filter((task) => task._id !== taskId));

      if (isGuest || !user) {
        return true;
      }

      try {
        await tasksApi.remove(taskId);
        return true;
      } catch (err) {
        setTasks(previous);
        setError(err.message || 'Failed to delete task.');
        return false;
      }
    },
    [tasks, isGuest, user]
  );

  const clearCompleted = useCallback(async () => {
    setError('');
    const previous = tasks;
    setTasks((prev) => prev.filter((task) => !task.completed));

    if (isGuest || !user) {
      return true;
    }

    try {
      await tasksApi.clearCompleted();
      return true;
    } catch (err) {
      setTasks(previous);
      setError(err.message || 'Failed to clear completed tasks.');
      return false;
    }
  }, [tasks, isGuest, user]);

  const dismissError = useCallback(() => setError(''), []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    return {
      total,
      completed,
      active: total - completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        filter,
        categoryFilter,
        searchQuery: debouncedSearchQuery,
        sortBy,
      }),
    [tasks, filter, categoryFilter, debouncedSearchQuery, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedTasks = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTasks.slice(start, start + PAGE_SIZE);
  }, [filteredTasks, safePage]);

  const value = useMemo(
    () => ({
      tasks,
      filteredTasks,
      paginatedTasks,
      currentPage: safePage,
      totalPages,
      pageSize: PAGE_SIZE,
      setCurrentPage,
      stats,
      loading,
      error,
      filter,
      setFilter,
      sortBy,
      setSortBy,
      categoryFilter,
      setCategoryFilter,
      searchQuery,
      debouncedSearchQuery,
      setSearchQuery,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      clearCompleted,
      dismissError,
    }),
    [
      tasks,
      filteredTasks,
      paginatedTasks,
      safePage,
      totalPages,
      stats,
      loading,
      error,
      filter,
      sortBy,
      categoryFilter,
      searchQuery,
      debouncedSearchQuery,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      clearCompleted,
      dismissError,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}
