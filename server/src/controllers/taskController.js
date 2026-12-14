const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function sanitizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))].slice(0, 5);
}

const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, tasks });
});

const createTask = asyncHandler(async (req, res) => {
  const { title, priority, dueDate, category, tags } = req.body;

  if (!title || !String(title).trim()) {
    throw createHttpError('Task title is required.', 400);
  }

  const task = await Task.create({
    user: req.user._id,
    title: String(title).trim(),
    priority: priority || 'medium',
    dueDate: dueDate ? new Date(dueDate) : null,
    category: category?.trim() || 'General',
    tags: sanitizeTags(tags),
  });

  res.status(201).json({ success: true, task });
});

const updateTask = asyncHandler(async (req, res) => {
  const { title, completed, priority, dueDate, category, tags } = req.body;

  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw createHttpError('Task not found.', 404);
  }

  if (title !== undefined) {
    const trimmed = String(title).trim();
    if (!trimmed) {
      throw createHttpError('Task title cannot be empty.', 400);
    }
    task.title = trimmed;
  }
  if (completed !== undefined) task.completed = Boolean(completed);
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
  if (category !== undefined) task.category = String(category).trim() || 'General';
  if (tags !== undefined) task.tags = sanitizeTags(tags);

  await task.save();
  res.json({ success: true, task });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw createHttpError('Task not found.', 404);
  }
  res.json({ success: true, id: task._id });
});

const clearCompleted = asyncHandler(async (req, res) => {
  const result = await Task.deleteMany({ user: req.user._id, completed: true });
  res.json({ success: true, deletedCount: result.deletedCount });
});

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  clearCompleted,
};
