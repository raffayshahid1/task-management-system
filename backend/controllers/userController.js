const User = require('../models/User');
const MemoryUser = require('../models/MemoryUser');

const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    console.log('🔍 Search query:', q);
    console.log('🔍 DB_TYPE:', process.env.DB_TYPE);
    
    if (!q || q.trim().length < 2) {
      console.log('🔍 Query too short, returning empty results');
      return res.json({ users: [] });
    }

    if (process.env.DB_TYPE === 'memory') {
      console.log('🔍 Using memory database for search');
      const memoryUser = new MemoryUser();
      const users = await memoryUser.searchUsers(q);
      console.log('🔍 Memory search results:', users);
      return res.json({ users });
    }

    console.log('🔍 Using MongoDB for search');
    const regex = new RegExp(q, 'i');
    const users = await User.find({ $or: [ { username: regex }, { email: regex } ] })
      .select('_id username email')
      .limit(10);
    console.log('🔍 MongoDB search results:', users);
    res.json({ users });
  } catch (error) {
    console.error('❌ Search users error:', error);
    res.status(500).json({ message: 'Server error while searching users' });
  }
};

module.exports = {
  searchUsers,
};