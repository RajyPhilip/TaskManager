import { useState } from 'react';
import { useTasks } from '../../context/TaskContext';
import { CATEGORIES, PRIORITIES, parseTagsInput, validateTaskTitle } from '../../utils/taskHelpers';
import { PlusIcon } from '../Icons';
import styles from './TaskForm.module.css';

export function TaskForm() {
  const { addTask } = useTasks();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('General');
  const [tagsRaw, setTagsRaw] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMsg = validateTaskTitle(title);
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setError('');
    setSubmitting(true);

    const ok = await addTask({
      title,
      priority,
      dueDate: dueDate || null,
      category,
      tags: parseTagsInput(tagsRaw),
    });

    setSubmitting(false);

    if (ok) {
      setTitle('');
      setDueDate('');
      setTagsRaw('');
    }
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit} noValidate>
      <div className={styles.mainRow}>
        <input
          type="text"
          className={styles.titleInput}
          placeholder="What needs to be done?"
          aria-label="New task title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          maxLength={200}
        />
        <button type="submit" className={styles.addBtn} disabled={submitting}>
          <PlusIcon />
          {submitting ? 'Adding...' : 'Add Task'}
        </button>
      </div>

      <div className={styles.metaRow}>
        <label className={styles.metaField}>
          <span className={styles.metaLabel}>Priority</span>
          <select
            className={styles.metaInput}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.metaField}>
          <span className={styles.metaLabel}>Category</span>
          <select
            className={styles.metaInput}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.metaField}>
          <span className={styles.metaLabel}>Due Date</span>
          <input
            type="date"
            className={styles.metaInput}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </label>

        <label className={styles.metaField}>
          <span className={styles.metaLabel}>Tags (comma-sep)</span>
          <input
            type="text"
            className={styles.metaInput}
            placeholder="api, ui"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
          />
        </label>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
