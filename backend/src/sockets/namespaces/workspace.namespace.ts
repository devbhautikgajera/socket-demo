import { Server, Namespace } from 'socket.io';
import { AuthenticatedSocket } from '../../middleware/socketAuth.middleware';

export const initializeWorkspaceNamespace = (io: Server): void => {
  const workspaceNamespace: Namespace = io.of('/workspace');

  // Apply authentication
  workspaceNamespace.use((socket, next) => {
    const authMiddleware = require('../../middleware/socketAuth.middleware').socketAuthMiddleware;
    authMiddleware(socket, next);
  });

  workspaceNamespace.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User ${socket.userId} connected to workspace namespace`);

    // Join a workspace room
    socket.on('workspace:join', (data: { workspaceId: string }) => {
      const { workspaceId } = data;
      const room = `workspace:${workspaceId}`;
      socket.join(room);
      console.log(`User ${socket.userId} joined workspace ${workspaceId}`);
      
      // Notify others in the workspace
      socket.to(room).emit('workspace:member:joined', {
        userId: socket.userId,
        user: socket.user,
        timestamp: new Date().toISOString(),
      });
    });

    // Leave a workspace room
    socket.on('workspace:leave', (data: { workspaceId: string }) => {
      const { workspaceId } = data;
      const room = `workspace:${workspaceId}`;
      socket.leave(room);
      console.log(`User ${socket.userId} left workspace ${workspaceId}`);
      
      socket.to(room).emit('workspace:member:left', {
        userId: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Workspace updated
    socket.on('workspace:update', (data: { workspaceId: string; updates: any }) => {
      const { workspaceId, updates } = data;
      const room = `workspace:${workspaceId}`;
      
      socket.to(room).emit('workspace:updated', {
        workspaceId,
        updates,
        updatedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Member added to workspace
    socket.on('workspace:member:added', (data: { workspaceId: string; memberId: string; role: string }) => {
      const { workspaceId, memberId, role } = data;
      const room = `workspace:${workspaceId}`;
      
      workspaceNamespace.to(room).emit('workspace:member:added', {
        workspaceId,
        memberId,
        role,
        addedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Member removed from workspace
    socket.on('workspace:member:removed', (data: { workspaceId: string; memberId: string }) => {
      const { workspaceId, memberId } = data;
      const room = `workspace:${workspaceId}`;
      
      workspaceNamespace.to(room).emit('workspace:member:removed', {
        workspaceId,
        memberId,
        removedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Member permissions updated
    socket.on('workspace:member:updated', (data: { workspaceId: string; memberId: string; role: string }) => {
      const { workspaceId, memberId, role } = data;
      const room = `workspace:${workspaceId}`;
      
      workspaceNamespace.to(room).emit('workspace:member:updated', {
        workspaceId,
        memberId,
        role,
        updatedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });
  });
};

