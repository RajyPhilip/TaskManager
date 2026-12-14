const express = require('express');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  clearCompleted,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.delete('/completed', clearCompleted);
router.route('/:id').patch(updateTask).delete(deleteTask);

module.exports = router;
