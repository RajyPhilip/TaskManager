import { memo, useState } from 'react';
import {
  CATEGORIES,
  PRIORITIES,
  getDueDateInfo,
  parseTagsInput,
  toDateInputValue,
  validateTaskTitle,
} from '../../utils/taskHelpers';
import { CalendarIcon, CheckIcon, EditIcon, TrashIcon } from '../Icons';
import styles from './TaskItem.module.css';

export const TaskItem = memo(function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [category, setCategory] = useState(task.category || 'General');
  const [dueDate, setDueDate] = useState(toDateInputValue(task.dueDate));
  const [tagsRaw, setTagsRaw] = useState((task.tags || []).join(', '));
  const [error, setError] = useState('');

  const dueInfo = getDueDateInfo(task.dueDate);

  const startEdit = () => {
    setTitle(task.title);
    setPriority(task.priority || 'medium');
    setCategory(task.category || 'General');
    setDueDate(toDateInputValue(task.dueDate));
    setTagsRaw((task.tags || []).join(', '));
    setError('');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const validationMsg = validateTaskTitle(title);
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    const ok = await onUpdate(task._id, {
      title: title.trim(),
      priority,
      category,
      dueDate: dueDate || null,
      tags: parseTagsInput(tagsRaw),
    });

    if (ok) {
      setEditing(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <li className={styles.item}>
        <form className={styles.editForm} onSubmit={handleSave} onKeyDown={handleKeyDown}>
          <input
            type="text"
            className={styles.editInput}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            aria-label="Edit task title"
            autoFocus
            maxLength={200}
          />

          <div className={styles.editGrid}>
            <select
              className={styles.editInput}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Edit priority"
            >
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              className={styles.editInput}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Edit category"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="date"
              className={styles.editInput}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Edit due date"
            />

            <input
              type="text"
              className={styles.editInput}
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="tags, comma-sep"
              aria-label="Edit tags"
            />
          </div>

          {error && (
            <p className={styles.editError} role="alert">
              {error}
            </p>
          )}

          <div className={styles.editActions}>
            <button type="submit" className={styles.saveBtn}>
              Save
            </button>
            <button type="button" className={styles.cancelBtn} onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`${styles.item} ${task.completed ? styles.completed : ''}`}>
      <button
        type="button"
        className={`${styles.checkbox} ${task.completed ? styles.checkboxChecked : ''}`}
        onClick={() => onToggle(task._id)}
        aria-label={task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`}
        aria-pressed={task.completed}
      >
        {task.completed && <CheckIcon />}
      </button>

      <div className={styles.content}>
        <div className={styles.titleRow}>
          <p className={`${styles.title} ${task.completed ? styles.titleDone : ''}`}>
            {task.title}
          </p>
        </div>

        <div className={styles.badges}>
          <span className={`${styles.badge} ${styles[`priority${task.priority || 'medium'}`]}`}>
            {(task.priority || 'medium').toUpperCase()}
          </span>

          {task.category && (
            <span className={`${styles.badge} ${styles.category}`}>{task.category}</span>
          )}

          {dueInfo && !task.completed && (
            <span className={`${styles.badge} ${styles[`due${dueInfo.status}`]}`}>
              <CalendarIcon />
              {dueInfo.label}
            </span>
          )}

          {(task.tags || []).map((tag) => (
            <span key={tag} className={`${styles.badge} ${styles.tag}`}>
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={startEdit}
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
        >
          <EditIcon />
        </button>
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.deleteBtn}`}
          onClick={() => onDelete(task._id)}
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
        >
          <TrashIcon />
        </button>
      </div>
    </li>
  );
});
