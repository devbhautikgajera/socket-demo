import { Server } from 'socket.io';
import { socketAuthMiddleware, AuthenticatedSocket } from '../middleware/socketAuth.middleware';
import { initializeWorkspaceNamespace } from './namespaces/workspace.namespace';
import { initializeTaskNamespace } from './namespaces/task.namespace';
import { initializeChatNamespace } from './namespaces/chat.namespace';
import { initializeNotificationNamespace } from './namespaces/notification.namespace';

export const initializeSocket = (io: Server): void => {
  // Apply authentication middleware to all namespaces
  io.use(socketAuthMiddleware);

  // Initialize namespaces
  initializeWorkspaceNamespace(io);
  initializeTaskNamespace(io);
  initializeChatNamespace(io);
  initializeNotificationNamespace(io);

  // Main connection handler
  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User ${socket.userId} connected`);

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`❌ User ${socket.userId} disconnected: ${reason}`);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`❌ Socket error for user ${socket.userId}:`, error);
    });
  });
};

