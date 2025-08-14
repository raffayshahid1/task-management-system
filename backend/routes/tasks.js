const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');
const { validateTask, handleValidationErrors } = require('../middleware/validation');
const { upload } = require('../utils/uploads');

// All routes are protected with authentication
router.use(auth);

// Get all tasks with search and filtering
router.get('/', taskController.getTasks);

// Get tasks shared with the user
router.get('/shared', taskController.getSharedTasks);

// Get task statistics
router.get('/stats', taskController.getTaskStats);

// Get single task
router.get('/:id', taskController.getTask);

// Create new task
router.post('/', validateTask, handleValidationErrors, taskController.createTask);

// Share task
router.put('/:id/share', taskController.shareTask);

// Upload attachment
router.post('/:id/attachments', upload.single('file'), taskController.uploadAttachment);

// Delete attachment
router.delete('/:id/attachments/:attachmentId', taskController.deleteAttachment);

// Update task
router.put('/:id', validateTask, handleValidationErrors, taskController.updateTask);

// Delete task
router.delete('/:id', taskController.deleteTask);

module.exports = router; 