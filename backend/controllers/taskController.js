const Task = require('../models/Task');
const MemoryTask = require('../models/MemoryTask');
const { createNotification } = require('../utils/notifications');
const path = require('path');

// Initialize memory task if using in-memory database
const memoryTask = process.env.DB_TYPE === 'memory' ? new MemoryTask() : null;

// Get all tasks with search and filtering
const getTasks = async (req, res) => {
  try {
    const { search, status, priority, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const userId = req.user._id;

    if (process.env.DB_TYPE === 'memory') {
      const filters = { search, status, priority, sortBy, sortOrder };
      const tasks = await memoryTask.findByUser(userId, filters);
      return res.json({ tasks, total: tasks.length });
    }

    let query = { $or: [ { owner: userId }, { 'sharedWith.user': userId } ] };

    if (search) {
      query.$and = [{
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ]
      }];
    }

    if (status && status !== 'all') {
      (query.$and || (query.$and = [])).push({ status });
    }
    if (priority && priority !== 'all') {
      (query.$and || (query.$and = [])).push({ priority });
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const tasks = await Task.find(query).sort(sortOptions).populate('owner', 'username');
    res.json({ tasks, total: tasks.length });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error while fetching tasks' });
  }
};

// Get single task by ID
const getTask = async (req, res) => {
  try {
    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.findById(req.params.id);
      if (!task || !(await memoryTask.hasAccess(req.params.id, req.user._id))) {
        return res.status(404).json({ message: 'Task not found' });
      }
      return res.json({ task });
    }

    const task = await Task.findOne({ _id: req.params.id }).populate('owner', 'username');
    if (!task || !(task.owner.equals(req.user._id) || task.sharedWith.some(s => s.user.equals(req.user._id)))) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error while fetching task' });
  }
};

// Create new task
const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, priority, tags } = req.body;

    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.create({
        title, description, status: status || 'Pending', dueDate, priority: priority || 'Medium', tags: tags || [], owner: req.user._id
      });
      return res.status(201).json({ message: 'Task created successfully', task });
    }

    const task = new Task({
      title, description, status: status || 'Pending', dueDate, priority: priority || 'Medium', tags: tags || [], owner: req.user._id
    });

    await task.save();
    await task.populate('owner', 'username');

    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error while creating task' });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, priority, tags } = req.body;

    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.update(req.params.id, { title, description, status, dueDate, priority, tags });
      if (!task || !(await memoryTask.hasAccess(req.params.id, req.user._id))) {
        return res.status(404).json({ message: 'Task not found' });
      }
      // Notify shared users about status update
      if (status) {
        for (const share of task.sharedWith || []) {
          await createNotification({
            recipient: share.user,
            sender: req.user._id,
            type: 'task_updated',
            title: 'Task status updated',
            message: `Status changed to ${status} for ${task.title}`,
            task: task._id,
          });
        }
      }
      return res.json({ message: 'Task updated successfully', task });
    }

    const task = await Task.findOne({ _id: req.params.id });
    if (!task || !(task.owner.equals(req.user._id) || task.sharedWith.some(s => s.user.equals(req.user._id) && s.permission !== 'view'))) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.status = status ?? task.status;
    task.dueDate = dueDate ?? task.dueDate;
    task.priority = priority ?? task.priority;
    task.tags = tags ?? task.tags;
    await task.save();

    // Notify shared users about status update
    if (status) {
      for (const share of task.sharedWith || []) {
        await createNotification({
          recipient: share.user,
          sender: req.user._id,
          type: 'task_updated',
          title: 'Task status updated',
          message: `Status changed to ${status} for ${task.title}`,
          task: task._id,
        });
      }
    }

    await task.populate('owner', 'username');
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error while updating task' });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.findById(req.params.id);
      if (!task || String(task.owner) !== String(req.user._id)) {
        return res.status(404).json({ message: 'Task not found' });
      }
      await memoryTask.delete(req.params.id);
      return res.json({ message: 'Task deleted successfully' });
    }

    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error while deleting task' });
  }
};

// Get task statistics
const getTaskStats = async (req, res) => {
  try {
    const userId = req.user._id;

    if (process.env.DB_TYPE === 'memory') {
      const stats = await memoryTask.getStats(userId);
      return res.json(stats);
    }

    const stats = await Task.aggregate([
      { $match: { $or: [ { owner: userId }, { 'sharedWith.user': userId } ] } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const totalTasks = await Task.countDocuments({ $or: [ { owner: userId }, { 'sharedWith.user': userId } ] });
    const completedTasks = stats.find(stat => stat._id === 'Completed')?.count || 0;
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({ stats, totalTasks, completedTasks, progressPercentage });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error while fetching statistics' });
  }
};

// Share task
const shareTask = async (req, res) => {
  try {
    const { sharedWith } = req.body; // [{ user, permission }]

    if (!Array.isArray(sharedWith)) {
      return res.status(400).json({ message: 'sharedWith must be an array' });
    }

    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.shareTask(req.params.id, req.user._id, sharedWith);
      // Notify recipients
      for (const share of sharedWith) {
        await createNotification({
          recipient: share.user,
          sender: req.user._id,
          type: 'task_shared',
          title: 'A task was shared with you',
          message: `You now have ${share.permission} access to ${task.title}`,
          task: task._id,
        });
      }
      return res.json({ message: 'Task shared successfully', task });
    }

    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.sharedWith = sharedWith;
    task.isShared = sharedWith.length > 0;
    await task.save();

    // Notify recipients
    for (const share of sharedWith) {
      await createNotification({
        recipient: share.user,
        sender: req.user._id,
        type: 'task_shared',
        title: 'A task was shared with you',
        message: `You now have ${share.permission} access to ${task.title}`,
        task: task._id,
      });
    }

    res.json({ message: 'Task shared successfully', task });
  } catch (error) {
    console.error('Share task error:', error);
    res.status(500).json({ message: 'Server error while sharing task' });
  }
};

// List tasks shared with the user
const getSharedTasks = async (req, res) => {
  try {
    const userId = req.user._id;

    if (process.env.DB_TYPE === 'memory') {
      const tasks = await memoryTask.findSharedWithUser(userId);
      return res.json({ tasks, total: tasks.length });
    }

    const tasks = await Task.find({ 'sharedWith.user': userId }).populate('owner', 'username');
    res.json({ tasks, total: tasks.length });
  } catch (error) {
    console.error('Get shared tasks error:', error);
    res.status(500).json({ message: 'Server error while fetching shared tasks' });
  }
};

// Upload attachment
const uploadAttachment = async (req, res) => {
  try {
    const taskId = req.params.id;
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'No file uploaded' });

    const attachment = {
      _id: Date.now().toString(),
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
      uploadedAt: new Date(),
      uploadedBy: req.user._id,
    };

    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.findById(taskId);
      if (!task || !(await memoryTask.hasAccess(taskId, req.user._id))) {
        return res.status(404).json({ message: 'Task not found' });
      }
      const updated = await memoryTask.addAttachment(taskId, attachment);
      return res.status(201).json({ message: 'Attachment uploaded', task: updated });
    }

    const task = await Task.findById(taskId);
    if (!task || !(task.owner.equals(req.user._id) || task.sharedWith.some(s => s.user.equals(req.user._id) && s.permission !== 'view'))) {
      return res.status(404).json({ message: 'Task not found' });
    }
    task.attachments.push(attachment);
    await task.save();
    res.status(201).json({ message: 'Attachment uploaded', task });
  } catch (error) {
    console.error('Upload attachment error:', error);
    res.status(500).json({ message: 'Server error while uploading attachment' });
  }
};

// Delete attachment
const deleteAttachment = async (req, res) => {
  try {
    const { id, attachmentId } = req.params;

    if (process.env.DB_TYPE === 'memory') {
      const task = await memoryTask.findById(id);
      if (!task || String(task.owner) !== String(req.user._id)) {
        return res.status(404).json({ message: 'Task not found' });
      }
      const updated = await memoryTask.removeAttachment(id, attachmentId);
      return res.json({ message: 'Attachment deleted', task: updated });
    }

    const task = await Task.findOne({ _id: id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.attachments = task.attachments.filter(a => String(a._id) !== String(attachmentId));
    await task.save();
    res.json({ message: 'Attachment deleted', task });
  } catch (error) {
    console.error('Delete attachment error:', error);
    res.status(500).json({ message: 'Server error while deleting attachment' });
  }
};

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
  shareTask,
  getSharedTasks,
  uploadAttachment,
  deleteAttachment,
}; 