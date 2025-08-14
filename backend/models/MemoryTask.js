const { sharedTasksDB } = require('./sharedDatabase');

class MemoryTask {
  constructor() {
    // Use shared database instance
    this.db = sharedTasksDB;
  }

  async create(taskData) {
    return new Promise((resolve, reject) => {
      const task = {
        _id: Date.now().toString(),
        ...taskData,
        owner: taskData.owner || taskData.user, // Support both old and new field names
        sharedWith: taskData.sharedWith || [],
        isShared: false,
        attachments: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.db.insert(task, (err, newTask) => {
        if (err) return reject(err);
        resolve(newTask);
      });
    });
  }

  async findById(id) {
    return new Promise((resolve, reject) => {
      this.db.findOne({ _id: id }, (err, task) => {
        if (err) return reject(err);
        resolve(task);
      });
    });
  }

  async findByUser(userId, filters = {}) {
    return new Promise((resolve, reject) => {
      let query = { 
        $or: [
          { owner: userId },
          { 'sharedWith.user': userId }
        ]
      };

      // Add search filter
      if (filters.search) {
        query.$and = [{
          $or: [
            { title: { $regex: filters.search, $options: 'i' } },
            { description: { $regex: filters.search, $options: 'i' } },
            { tags: { $in: [new RegExp(filters.search, 'i')] } }
          ]
        }];
      }

      // Add status filter
      if (filters.status && filters.status !== 'all') {
        if (query.$and) {
          query.$and.push({ status: filters.status });
        } else {
          query.$and = [{ status: filters.status }];
        }
      }

      // Add priority filter
      if (filters.priority && filters.priority !== 'all') {
        if (query.$and) {
          query.$and.push({ priority: filters.priority });
        } else {
          query.$and = [{ priority: filters.priority }];
        }
      }

      this.db.find(query, (err, tasks) => {
        if (err) return reject(err);
        
        // Sort tasks
        const sortBy = filters.sortBy || 'createdAt';
        const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;
        
        tasks.sort((a, b) => {
          if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
          if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
          return 0;
        });

        resolve(tasks);
      });
    });
  }

  async findSharedWithUser(userId) {
    return new Promise((resolve, reject) => {
      this.db.find({ 'sharedWith.user': userId }, (err, tasks) => {
        if (err) return reject(err);
        resolve(tasks);
      });
    });
  }

  async findOwnedByUser(userId) {
    return new Promise((resolve, reject) => {
      this.db.find({ owner: userId }, (err, tasks) => {
        if (err) return reject(err);
        resolve(tasks);
      });
    });
  }

  async update(id, updateData) {
    return new Promise((resolve, reject) => {
      const update = {
        ...updateData,
        updatedAt: new Date()
      };

      this.db.update({ _id: id }, { $set: update }, {}, (err, numReplaced) => {
        if (err) return reject(err);
        if (numReplaced === 0) {
          return reject(new Error('Task not found'));
        }
        
        // Get updated task
        this.findById(id).then(resolve).catch(reject);
      });
    });
  }

  async shareTask(taskId, userId, sharedWithUsers) {
    return new Promise((resolve, reject) => {
      const update = {
        sharedWith: sharedWithUsers,
        isShared: sharedWithUsers.length > 0,
        updatedAt: new Date()
      };

      this.db.update({ _id: taskId, owner: userId }, { $set: update }, {}, (err, numReplaced) => {
        if (err) return reject(err);
        if (numReplaced === 0) {
          return reject(new Error('Task not found or you are not the owner'));
        }
        
        // Get updated task
        this.findById(taskId).then(resolve).catch(reject);
      });
    });
  }

  async delete(id) {
    return new Promise((resolve, reject) => {
      this.db.remove({ _id: id }, {}, (err, numRemoved) => {
        if (err) return reject(err);
        if (numRemoved === 0) {
          return reject(new Error('Task not found'));
        }
        resolve({ message: 'Task deleted successfully' });
      });
    });
  }

  async getStats(userId) {
    return new Promise((resolve, reject) => {
      const query = { 
        $or: [
          { owner: userId },
          { 'sharedWith.user': userId }
        ]
      };

      this.db.find(query, (err, tasks) => {
        if (err) return reject(err);

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.status === 'Completed').length;
        const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        const stats = [
          { _id: 'Pending', count: tasks.filter(t => t.status === 'Pending').length },
          { _id: 'In Progress', count: tasks.filter(t => t.status === 'In Progress').length },
          { _id: 'Completed', count: completedTasks }
        ];

        resolve({
          stats,
          totalTasks,
          completedTasks,
          progressPercentage
        });
      });
    });
  }

  async hasAccess(taskId, userId) {
    return new Promise((resolve, reject) => {
      this.db.findOne({ _id: taskId }, (err, task) => {
        if (err) return reject(err);
        if (!task) return resolve(false);
        
        const hasAccess = task.owner === userId || 
                         task.sharedWith.some(share => share.user === userId);
        resolve(hasAccess);
      });
    });
  }

  async getUserPermission(taskId, userId) {
    return new Promise((resolve, reject) => {
      this.db.findOne({ _id: taskId }, (err, task) => {
        if (err) return reject(err);
        if (!task) return resolve(null);
        
        if (task.owner === userId) {
          resolve('admin');
        } else {
          const share = task.sharedWith.find(s => s.user === userId);
          resolve(share ? share.permission : null);
        }
      });
    });
  }

  async addAttachment(taskId, attachment) {
    return new Promise((resolve, reject) => {
      this.db.update({ _id: taskId }, { $push: { attachments: attachment }, $set: { updatedAt: new Date() } }, {}, (err) => {
        if (err) return reject(err);
        this.findById(taskId).then(resolve).catch(reject);
      });
    });
  }

  async removeAttachment(taskId, attachmentId) {
    return new Promise((resolve, reject) => {
      this.db.update({ _id: taskId }, { $pull: { attachments: { _id: attachmentId } }, $set: { updatedAt: new Date() } }, {}, (err) => {
        if (err) return reject(err);
        this.findById(taskId).then(resolve).catch(reject);
      });
    });
  }
}

module.exports = MemoryTask; 