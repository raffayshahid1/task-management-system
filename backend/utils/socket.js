let ioInstance = null;

const userIdToSockets = new Map();

function initSocketIO(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    const { userId } = socket.handshake.auth || {};
    if (userId) {
      const set = userIdToSockets.get(userId) || new Set();
      set.add(socket.id);
      userIdToSockets.set(userId, set);
    }

    socket.on('disconnect', () => {
      if (userId) {
        const set = userIdToSockets.get(userId);
        if (set) {
          set.delete(socket.id);
          if (set.size === 0) {
            userIdToSockets.delete(userId);
          } else {
            userIdToSockets.set(userId, set);
          }
        }
      }
    });
  });
}

function emitToUser(userId, event, payload) {
  if (!ioInstance) return;
  const sockets = userIdToSockets.get(String(userId));
  if (!sockets) return;
  sockets.forEach((socketId) => {
    ioInstance.to(socketId).emit(event, payload);
  });
}

module.exports = {
  initSocketIO,
  emitToUser,
};