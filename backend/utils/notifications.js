const Notification = require('../models/Notification');
const MemoryNotification = require('../models/MemoryNotification');
const { emitToUser } = require('./socket');

async function createNotification({ recipient, sender, type, title, message, task, metadata }) {
  const dbType = process.env.DB_TYPE || 'mongodb';
  let saved;
  if (dbType === 'memory') {
    const mem = new MemoryNotification();
    saved = await mem.create({ recipient, sender, type, title, message, task, metadata });
  } else {
    saved = await Notification.create({ recipient, sender, type, title, message, task, metadata });
  }

  // Emit real-time notification
  emitToUser(String(recipient), 'notification', {
    _id: saved._id,
    type,
    title,
    message,
    task,
    metadata,
    createdAt: saved.createdAt,
  });

  return saved;
}

async function getNotifications(recipient, { unreadOnly = false, limit } = {}) {
  const dbType = process.env.DB_TYPE || 'mongodb';
  if (dbType === 'memory') {
    const mem = new MemoryNotification();
    return mem.findByRecipient(String(recipient), { unreadOnly, limit });
  }
  const query = { recipient };
  if (unreadOnly) query.read = false;
  const q = Notification.find(query).sort({ createdAt: -1 });
  if (limit) q.limit(limit);
  return q.exec();
}

module.exports = {
  createNotification,
  getNotifications,
};