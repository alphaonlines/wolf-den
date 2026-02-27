import { Server } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

interface User {
  userId: string;
  username: string;
}

interface ConnectedUser {
  socketId: string;
  user: User;
}

const connectedUsers = new Map<string, ConnectedUser>();
const userSockets = new Map<string, string>();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('authenticate', (data: { token: string }) => {
    try {
      const jwt = require('jsonwebtoken');
      const secret = process.env.JWT_SECRET || 'fallback-secret';
      const payload = jwt.verify(data.token, secret) as { userId: string };
      
      connectedUsers.set(socket.id, {
        socketId: socket.id,
        user: {
          userId: payload.userId,
          username: 'User',
        },
      });
      
      userSockets.set(payload.userId, socket.id);
      
      socket.emit('authenticated', { success: true });
      console.log('User authenticated:', payload.userId);
    } catch (error) {
      socket.emit('authenticated', { success: false, error: 'Invalid token' });
    }
  });

  socket.on('join_channel', (data: { channelId: string }) => {
    socket.join(`channel:${data.channelId}`);
    console.log(`Socket ${socket.id} joined channel ${data.channelId}`);
  });

  socket.on('leave_channel', (data: { channelId: string }) => {
    socket.leave(`channel:${data.channelId}`);
    console.log(`Socket ${socket.id} left channel ${data.channelId}`);
  });

  socket.on('message:send', (data: { channelId: string; content: string }) => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      io.to(`channel:${data.channelId}`).emit('message:new', {
        content: data.content,
        user: user.user,
        channelId: data.channelId,
        createdAt: new Date().toISOString(),
      });
    }
  });

  socket.on('typing:start', (data: { channelId: string; username: string }) => {
    socket.to(`channel:${data.channelId}`).emit('typing:start', {
      username: data.username,
    });
  });

  socket.on('typing:stop', (data: { channelId: string }) => {
    socket.to(`channel:${data.channelId}`).emit('typing:stop', {});
  });

  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      userSockets.delete(user.user.userId);
      connectedUsers.delete(socket.id);
    }
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.SOCKET_PORT || 3003;

httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});
