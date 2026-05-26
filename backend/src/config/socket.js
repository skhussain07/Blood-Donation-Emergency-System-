const socketio = require('socket.io');
const Message = require('../models/Message');

let io;
const userSockets = new Map(); // maps userId -> socketId

const initSocket = (server) => {
  io = socketio(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Register user socket mapping
    socket.on('join-user', (userId) => {
      userSockets.set(userId, socket.id);
      socket.userId = userId;
      console.log(`User registered: ${userId} -> Socket: ${socket.id}`);
    });

    // Handle real-time chat messaging
    socket.on('send-message', async (data) => {
      const { requestId, senderId, recipientId, text } = data;

      try {
        // Save to Database
        const messageObj = await Message.create({
          requestId,
          sender: senderId,
          message: text
        });

        // Populate sender details
        const populatedMessage = await Message.findById(messageObj._id)
          .populate('sender', 'name role');

        // Emit message to recipient if online
        const recipientSocketId = getSocketIdByUserId(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('receive-message', populatedMessage);
        }

        // Send confirmation back to the sender
        socket.emit('message-sent', populatedMessage);
      } catch (error) {
        console.error(`Socket chat save error: ${error.message}`);
      }
    });

    // Handle user disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        userSockets.delete(socket.userId);
        console.log(`User unregistered on disconnect: ${socket.userId}`);
      }
    });
  });

  return io;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

const getSocketIdByUserId = (userId) => {
  return userSockets.get(userId.toString());
};

module.exports = {
  initSocket,
  getIo,
  getSocketIdByUserId,
  userSockets
};
