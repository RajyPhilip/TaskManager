export const CATEGORIES = ['General', 'Work', 'Personal', 'Study', 'Urgent'];

export const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
};

export function validateTaskTitle(title) {
  const trimmed = String(title || '').trim();
  if (!trimmed) {
    return 'Please enter a task title.';
  }
  if (trimmed.length > 200) {
    return 'Task title cannot exceed 200 characters.';
  }
  return '';
}

export function parseTagsInput(raw) {
  if (!raw) return [];
  const unique = new Set(
    String(raw)
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
  );
  return Array.from(unique).slice(0, 5);
}

export function getDueDateInfo(dueDate) {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(date);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  const formatted = target.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  if (diffDays < 0) {
    return { label: `Overdue (${formatted})`, status: 'overdue' };
  }
  if (diffDays === 0) {
    return { label: 'Due Today', status: 'today' };
  }
  return { label: `Due ${formatted}`, status: 'upcoming' };
}

export function toDateInputValue(dueDate) {
  if (!dueDate) return '';
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function filterAndSortTasks(tasks, { filter, categoryFilter, searchQuery, sortBy }) {
  const query = searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;

    if (query) {
      const inTitle = task.title.toLowerCase().includes(query);
      const inCategory = (task.category || '').toLowerCase().includes(query);
      const inTags = (task.tags || []).some((tag) => tag.toLowerCase().includes(query));
      if (!inTitle && !inCategory && !inTags) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'priority') {
      const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      if (diff !== 0) return diff;
    }

    if (sortBy === 'dueDate') {
      const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      if (aTime !== bTime) return aTime - bTime;
    }

    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });
}
