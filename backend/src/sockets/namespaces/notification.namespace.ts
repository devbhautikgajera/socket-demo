import { Server, Namespace } from 'socket.io';
import { AuthenticatedSocket } from '../../middleware/socketAuth.middleware';

export const initializeNotificationNamespace = (io: Server): void => {
  const notificationNamespace: Namespace = io.of('/notification');

  // Apply authentication
  notificationNamespace.use((socket, next) => {
    const authMiddleware = require('../../middleware/socketAuth.middleware').socketAuthMiddleware;
    authMiddleware(socket, next);
  });

  notificationNamespace.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User ${socket.userId} connected to notification namespace`);

    // Join user's personal notification room
    const userRoom = `user:${socket.userId}`;
    socket.join(userRoom);
    console.log(`User ${socket.userId} joined their notification room`);

    // Mark notification as read
    socket.on('notification:read', (data: { notificationId: string }) => {
      const { notificationId } = data;
      
      // Emit back to the user to confirm
      socket.emit('notification:read:confirmed', {
        notificationId,
        timestamp: new Date().toISOString(),
      });
    });

    // Mark all notifications as read
    socket.on('notification:read:all', () => {
      socket.emit('notification:read:all:confirmed', {
        timestamp: new Date().toISOString(),
      });
    });

    // Helper function to send notification to a user
    // This would typically be called from your service layer
    socket.on('notification:send', (data: { 
      userId: string; 
      notification: {
        type: string;
        title: string;
        message: string;
        data?: any;
      };
    }) => {
      const { userId, notification } = data;
      const targetRoom = `user:${userId}`;
      
      notificationNamespace.to(targetRoom).emit('notification:new', {
        ...notification,
        id: `notif_${Date.now()}_${userId}`,
        timestamp: new Date().toISOString(),
      });
    });
  });
};

// Helper function to send notification (can be imported in services)
export const sendNotification = (
  io: Server,
  userId: string,
  notification: {
    type: string;
    title: string;
    message: string;
    data?: any;
  }
): void => {
  const notificationNamespace = io.of('/notification');
  const userRoom = `user:${userId}`;
  
  notificationNamespace.to(userRoom).emit('notification:new', {
    ...notification,
    id: `notif_${Date.now()}_${userId}`,
    timestamp: new Date().toISOString(),
  });
};

