const Task = require('../models/Task');
const MemoryTask = require('../models/MemoryTask');

const memoryTask = process.env.DB_TYPE === 'memory' ? new MemoryTask() : null;

const overview = async (req, res) => {
  try {
    const userId = req.user._id;

    if (process.env.DB_TYPE === 'memory') {
      const tasks = await memoryTask.findByUser(userId, {});
      const total = tasks.length;
      const completed = tasks.filter(t => t.status === 'Completed').length;
      const inProgress = tasks.filter(t => t.status === 'In Progress').length;
      const pending = tasks.filter(t => t.status === 'Pending').length;
      const overdue = tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'Completed').length;
      return res.json({ total, completed, inProgress, pending, overdue });
    }

    const match = { $or: [ { owner: userId }, { 'sharedWith.user': userId } ] };
    const statusGroups = await Task.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const total = await Task.countDocuments(match);
    const completed = statusGroups.find(s => s._id === 'Completed')?.count || 0;
    const inProgress = statusGroups.find(s => s._id === 'In Progress')?.count || 0;
    const pending = statusGroups.find(s => s._id === 'Pending')?.count || 0;

    const overdue = await Task.countDocuments({ ...match, dueDate: { $lt: new Date() }, status: { $ne: 'Completed' } });

    res.json({ total, completed, inProgress, pending, overdue });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ message: 'Server error while fetching analytics overview' });
  }
};

const trends = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = 'weekly', limit = 8 } = req.query; // weekly or monthly

    if (process.env.DB_TYPE === 'memory') {
      const tasks = await memoryTask.findByUser(userId, {});
      const buckets = new Map();
      const doneBuckets = new Map();
      tasks.forEach(t => {
        const date = new Date(t.createdAt || t.createdAt || Date.now());
        const key = period === 'monthly'
          ? `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`
          : `${date.getFullYear()}-W${getWeekNumber(date)}`;
        buckets.set(key, (buckets.get(key) || 0) + 1);
        if (t.status === 'Completed') doneBuckets.set(key, (doneBuckets.get(key) || 0) + 1);
      });
      const labels = Array.from(buckets.keys()).sort().slice(-Number(limit));
      const created = labels.map(l => buckets.get(l) || 0);
      const completed = labels.map(l => doneBuckets.get(l) || 0);
      return res.json({ labels, created, completed });
    }

    const match = { $or: [ { owner: userId }, { 'sharedWith.user': userId } ] };

    if (period === 'monthly') {
      const data = await Task.aggregate([
        { $match: match },
        { $group: { _id: { m: { $dateToString: { format: '%Y-%m', date: '$createdAt' } } }, created: { $sum: 1 } } },
        { $sort: { '_id.m': 1 } }
      ]);
      const completedData = await Task.aggregate([
        { $match: { ...match, status: 'Completed' } },
        { $group: { _id: { m: { $dateToString: { format: '%Y-%m', date: '$createdAt' } } }, completed: { $sum: 1 } } },
        { $sort: { '_id.m': 1 } }
      ]);
      const labels = data.map(d => d._id.m).slice(-Number(limit));
      const completedMap = new Map(completedData.map(d => [d._id.m, d.completed]));
      const created = labels.map(l => data.find(d => d._id.m === l)?.created || 0);
      const completed = labels.map(l => completedMap.get(l) || 0);
      return res.json({ labels, created, completed });
    }

    const data = await Task.aggregate([
      { $match: match },
      { $group: { _id: { y: { $isoWeekYear: '$createdAt' }, w: { $isoWeek: '$createdAt' } }, created: { $sum: 1 } } },
      { $sort: { '_id.y': 1, '_id.w': 1 } }
    ]);
    const completedData = await Task.aggregate([
      { $match: { ...match, status: 'Completed' } },
      { $group: { _id: { y: { $isoWeekYear: '$createdAt' }, w: { $isoWeek: '$createdAt' } }, completed: { $sum: 1 } } },
      { $sort: { '_id.y': 1, '_id.w': 1 } }
    ]);
    const labels = data.map(d => `${d._id.y}-W${d._id.w}`).slice(-Number(limit));
    const completedMap = new Map(completedData.map(d => [`${d._id.y}-W${d._id.w}`, d.completed]));
    const created = labels.map(l => data.find(d => `${d._id.y}-W${d._id.w}` === l)?.created || 0);
    const completed = labels.map(l => completedMap.get(l) || 0);
    res.json({ labels, created, completed });
  } catch (error) {
    console.error('Analytics trends error:', error);
    res.status(500).json({ message: 'Server error while fetching analytics trends' });
  }
};

function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  return Math.ceil((((d - yearStart) / 86400000) + 1)/7);
}

module.exports = { overview, trends };