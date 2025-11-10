import { Server, Namespace } from 'socket.io';
import { AuthenticatedSocket } from '../../middleware/socketAuth.middleware';

export const initializeChatNamespace = (io: Server): void => {
  const chatNamespace: Namespace = io.of('/chat');

  // Apply authentication
  chatNamespace.use((socket, next) => {
    const authMiddleware = require('../../middleware/socketAuth.middleware').socketAuthMiddleware;
    authMiddleware(socket, next);
  });

  chatNamespace.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User ${socket.userId} connected to chat namespace`);

    // Join a channel or DM room
    socket.on('chat:join', (data: { channelId?: string; userId?: string }) => {
      if (data.channelId) {
        const room = `channel:${data.channelId}`;
        socket.join(room);
        console.log(`User ${socket.userId} joined channel ${data.channelId}`);
      } else if (data.userId) {
        // For DM, create a consistent room name
        const room = `dm:${[socket.userId, data.userId].sort().join(':')}`;
        socket.join(room);
        console.log(`User ${socket.userId} joined DM with ${data.userId}`);
      }
    });

    // Leave a channel or DM room
    socket.on('chat:leave', (data: { channelId?: string; userId?: string }) => {
      if (data.channelId) {
        const room = `channel:${data.channelId}`;
        socket.leave(room);
      } else if (data.userId) {
        const room = `dm:${[socket.userId, data.userId].sort().join(':')}`;
        socket.leave(room);
      }
    });

    // Send message
    socket.on('chat:message:send', (data: { 
      message: string; 
      channelId?: string; 
      userId?: string;
      workspaceId: string;
      attachments?: any[];
    }) => {
      const { message, channelId, userId, workspaceId, attachments } = data;
      
      const messageData = {
        id: `msg_${Date.now()}_${socket.userId}`,
        message,
        senderId: socket.userId,
        sender: socket.user,
        channelId,
        userId,
        workspaceId,
        attachments,
        timestamp: new Date().toISOString(),
      };

      if (channelId) {
        // Channel message
        const room = `channel:${channelId}`;
        chatNamespace.to(room).emit('chat:message:receive', messageData);
      } else if (userId) {
        // DM message
        const room = `dm:${[socket.userId, userId].sort().join(':')}`;
        chatNamespace.to(room).emit('chat:message:receive', messageData);
      }
    });

    // Typing indicator - start
    socket.on('chat:typing:start', (data: { channelId?: string; userId?: string }) => {
      const { channelId, userId } = data;
      
      if (channelId) {
        const room = `channel:${channelId}`;
        socket.to(room).emit('chat:typing:start', {
          userId: socket.userId,
          user: socket.user,
        });
      } else if (userId) {
        const room = `dm:${[socket.userId, userId].sort().join(':')}`;
        socket.to(room).emit('chat:typing:start', {
          userId: socket.userId,
          user: socket.user,
        });
      }
    });

    // Typing indicator - stop
    socket.on('chat:typing:stop', (data: { channelId?: string; userId?: string }) => {
      const { channelId, userId } = data;
      
      if (channelId) {
        const room = `channel:${channelId}`;
        socket.to(room).emit('chat:typing:stop', {
          userId: socket.userId,
        });
      } else if (userId) {
        const room = `dm:${[socket.userId, userId].sort().join(':')}`;
        socket.to(room).emit('chat:typing:stop', {
          userId: socket.userId,
        });
      }
    });

    // Edit message
    socket.on('chat:message:edit', (data: { 
      messageId: string; 
      newMessage: string; 
      channelId?: string; 
      userId?: string;
    }) => {
      const { messageId, newMessage, channelId, userId } = data;
      
      if (channelId) {
        const room = `channel:${channelId}`;
        chatNamespace.to(room).emit('chat:message:edited', {
          messageId,
          newMessage,
          editedBy: socket.userId,
          timestamp: new Date().toISOString(),
        });
      } else if (userId) {
        const room = `dm:${[socket.userId, userId].sort().join(':')}`;
        chatNamespace.to(room).emit('chat:message:edited', {
          messageId,
          newMessage,
          editedBy: socket.userId,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // Delete message
    socket.on('chat:message:delete', (data: { 
      messageId: string; 
      channelId?: string; 
      userId?: string;
    }) => {
      const { messageId, channelId, userId } = data;
      
      if (channelId) {
        const room = `channel:${channelId}`;
        chatNamespace.to(room).emit('chat:message:deleted', {
          messageId,
          deletedBy: socket.userId,
          timestamp: new Date().toISOString(),
        });
      } else if (userId) {
        const room = `dm:${[socket.userId, userId].sort().join(':')}`;
        chatNamespace.to(room).emit('chat:message:deleted', {
          messageId,
          deletedBy: socket.userId,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // Add reaction to message
    socket.on('chat:reaction:add', (data: { 
      messageId: string; 
      reaction: string; 
      channelId?: string; 
      userId?: string;
    }) => {
      const { messageId, reaction, channelId, userId } = data;
      
      if (channelId) {
        const room = `channel:${channelId}`;
        chatNamespace.to(room).emit('chat:reaction:added', {
          messageId,
          reaction,
          userId: socket.userId,
          timestamp: new Date().toISOString(),
        });
      } else if (userId) {
        const room = `dm:${[socket.userId, userId].sort().join(':')}`;
        chatNamespace.to(room).emit('chat:reaction:added', {
          messageId,
          reaction,
          userId: socket.userId,
          timestamp: new Date().toISOString(),
        });
      }
    });
  });
};

