const bcrypt = require('bcryptjs');
const { sharedUsersDB } = require('./sharedDatabase');

class MemoryUser {
  constructor() {
    // Use shared database instance
    this.db = sharedUsersDB;
  }

  async create(userData) {
    return new Promise((resolve, reject) => {
      // Check if user already exists
      this.db.findOne({ $or: [{ email: userData.email }, { username: userData.username }] }, (err, existingUser) => {
        if (err) return reject(err);
        if (existingUser) {
          return reject(new Error('User already exists with this email or username'));
        }

        // Hash password
        bcrypt.hash(userData.password, 10, (err, hashedPassword) => {
          if (err) return reject(err);

          const user = {
            _id: Date.now().toString(),
            username: userData.username,
            email: userData.email,
            password: hashedPassword,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          this.db.insert(user, (err, newUser) => {
            if (err) return reject(err);
            const { password, ...userWithoutPassword } = newUser;
            resolve(userWithoutPassword);
          });
        });
      });
    });
  }

  async findByEmail(email) {
    return new Promise((resolve, reject) => {
      this.db.findOne({ email }, (err, user) => {
        if (err) return reject(err);
        resolve(user);
      });
    });
  }

  async findById(id) {
    return new Promise((resolve, reject) => {
      this.db.findOne({ _id: id }, (err, user) => {
        if (err) return reject(err);
        if (user) {
          const { password, ...userWithoutPassword } = user;
          resolve(userWithoutPassword);
        } else {
          resolve(null);
        }
      });
    });
  }

  async comparePassword(user, candidatePassword) {
    return bcrypt.compare(candidatePassword, user.password);
  }

  async searchUsers(query) {
    return new Promise((resolve, reject) => {
      try {
        // Get all users first, then filter manually
        this.db.find({}, (err, allUsers) => {
          if (err) {
            console.error('❌ NeDB find error:', err);
            return reject(err);
          }
          
          console.log('🔍 All users found:', allUsers.length);
          
          // Filter users manually using regex
          const regex = new RegExp(query, 'i');
          const filteredUsers = allUsers.filter(user => 
            regex.test(user.username || '') || regex.test(user.email || '')
          );
          
          console.log('🔍 Filtered users:', filteredUsers.length);
          
          // Return only necessary fields and limit to 10 results
          const limitedUsers = filteredUsers.slice(0, 10).map(user => ({
            _id: user._id,
            username: user.username,
            email: user.email
          }));
          
          console.log('🔍 Final results:', limitedUsers);
          resolve(limitedUsers);
        });
      } catch (error) {
        console.error('❌ SearchUsers error:', error);
        reject(error);
      }
    });
  }
}

module.exports = MemoryUser; 