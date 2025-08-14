const { sharedNotificationsDB } = require('./sharedDatabase');

class MemoryNotification {
  constructor() {
    // Use shared database instance
    this.db = sharedNotificationsDB;
  }

  async create(notificationData) {
    return new Promise((resolve, reject) => {
      const notification = {
        _id: Date.now().toString(),
        ...notificationData,
        read: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.db.insert(notification, (err, newNotification) => {
        if (err) return reject(err);
        resolve(newNotification);
      });
    });
  }

  async findById(id) {
    return new Promise((resolve, reject) => {
      this.db.findOne({ _id: id }, (err, notification) => {
        if (err) return reject(err);
        resolve(notification);
      });
    });
  }

  async findByRecipient(recipientId, options = {}) {
    return new Promise((resolve, reject) => {
      let query = { recipient: recipientId };
      
      if (options.unreadOnly) {
        query.read = false;
      }

      this.db.find(query, (err, notifications) => {
        if (err) return reject(err);
        
        // Sort by creation date (newest first)
        notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // Apply limit if specified
        if (options.limit) {
          notifications = notifications.slice(0, options.limit);
        }
        
        resolve(notifications);
      });
    });
  }

  async markAsRead(id) {
    return new Promise((resolve, reject) => {
      const update = {
        read: true,
        readAt: new Date(),
        updatedAt: new Date()
      };

      this.db.update({ _id: id }, { $set: update }, {}, (err, numReplaced) => {
        if (err) return reject(err);
        if (numReplaced === 0) {
          return reject(new Error('Notification not found'));
        }
        
        // Get updated notification
        this.findById(id).then(resolve).catch(reject);
      });
    });
  }

  async markAllAsRead(recipientId) {
    return new Promise((resolve, reject) => {
      const update = {
        read: true,
        readAt: new Date(),
        updatedAt: new Date()
      };

      this.db.update({ recipient: recipientId, read: false }, { $set: update }, { multi: true }, (err, numReplaced) => {
        if (err) return reject(err);
        resolve({ message: `${numReplaced} notifications marked as read` });
      });
    });
  }

  async delete(id) {
    return new Promise((resolve, reject) => {
      this.db.remove({ _id: id }, {}, (err, numRemoved) => {
        if (err) return reject(err);
        if (numRemoved === 0) {
          return reject(new Error('Notification not found'));
        }
        resolve({ message: 'Notification deleted successfully' });
      });
    });
  }

  async getUnreadCount(recipientId) {
    return new Promise((resolve, reject) => {
      this.db.count({ recipient: recipientId, read: false }, (err, count) => {
        if (err) return reject(err);
        resolve(count);
      });
    });
  }

  async deleteOldNotifications(recipientId, daysOld = 30) {
    return new Promise((resolve, reject) => {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      this.db.remove({ 
        recipient: recipientId, 
        createdAt: { $lt: cutoffDate },
        read: true 
      }, { multi: true }, (err, numRemoved) => {
        if (err) return reject(err);
        resolve({ message: `${numRemoved} old notifications deleted` });
      });
    });
  }

  // Static method to create notification
  static async createNotification(data) {
    const notification = new MemoryNotification();
    return notification.create(data);
  }

  // Static method to get unread count
  static async getUnreadCount(recipientId) {
    const notification = new MemoryNotification();
    return notification.getUnreadCount(recipientId);
  }
}

module.exports = MemoryNotification; 