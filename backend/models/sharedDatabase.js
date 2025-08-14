const Datastore = require('nedb');

// Create shared in-memory databases that persist across requests
const sharedUsersDB = new Datastore();
const sharedTasksDB = new Datastore();
const sharedNotificationsDB = new Datastore();

// Initialize the databases
sharedUsersDB.ensureIndex({ fieldName: 'email', unique: true });
sharedUsersDB.ensureIndex({ fieldName: 'username', unique: true });

module.exports = {
  sharedUsersDB,
  sharedTasksDB,
  sharedNotificationsDB
}; 