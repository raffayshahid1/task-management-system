const { getNotifications } = require('../utils/notifications');

const listNotifications = async (req, res) => {
  try {
    const { unreadOnly, limit } = req.query;
    const items = await getNotifications(req.user._id, {
      unreadOnly: String(unreadOnly) === 'true',
      limit: limit ? Number(limit) : undefined,
    });
    res.json({ notifications: items });
  } catch (error) {
    console.error('List notifications error:', error);
    res.status(500).json({ message: 'Server error while fetching notifications' });
  }
};

module.exports = {
  listNotifications,
};