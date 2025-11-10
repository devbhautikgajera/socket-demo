import { Server, Namespace } from 'socket.io';
import { AuthenticatedSocket } from '../../middleware/socketAuth.middleware';

export const initializeTaskNamespace = (io: Server): void => {
  const taskNamespace: Namespace = io.of('/task');

  // Apply authentication
  taskNamespace.use((socket, next) => {
    const authMiddleware = require('../../middleware/socketAuth.middleware').socketAuthMiddleware;
    authMiddleware(socket, next);
  });

  taskNamespace.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User ${socket.userId} connected to task namespace`);

    // Join a task room (for specific task updates)
    socket.on('task:join', (data: { taskId: string }) => {
      const { taskId } = data;
      const room = `task:${taskId}`;
      socket.join(room);
      console.log(`User ${socket.userId} joined task ${taskId}`);
    });

    // Leave a task room
    socket.on('task:leave', (data: { taskId: string }) => {
      const { taskId } = data;
      const room = `task:${taskId}`;
      socket.leave(room);
    });

    // Task created
    socket.on('task:create', (data: { task: any; workspaceId: string }) => {
      const { task, workspaceId } = data;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(workspaceRoom).emit('task:created', {
        task,
        createdBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Task updated
    socket.on('task:update', (data: { taskId: string; updates: any; workspaceId: string }) => {
      const { taskId, updates, workspaceId } = data;
      const taskRoom = `task:${taskId}`;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(taskRoom).to(workspaceRoom).emit('task:updated', {
        taskId,
        updates,
        updatedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Task deleted
    socket.on('task:delete', (data: { taskId: string; workspaceId: string }) => {
      const { taskId, workspaceId } = data;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(workspaceRoom).emit('task:deleted', {
        taskId,
        deletedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Task assigned
    socket.on('task:assign', (data: { taskId: string; assigneeId: string; workspaceId: string }) => {
      const { taskId, assigneeId, workspaceId } = data;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(workspaceRoom).emit('task:assigned', {
        taskId,
        assigneeId,
        assignedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Task status changed
    socket.on('task:status:change', (data: { taskId: string; status: string; workspaceId: string }) => {
      const { taskId, status, workspaceId } = data;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(workspaceRoom).emit('task:status:changed', {
        taskId,
        status,
        changedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Comment added to task
    socket.on('task:comment:add', (data: { taskId: string; comment: any; workspaceId: string }) => {
      const { taskId, comment, workspaceId } = data;
      const taskRoom = `task:${taskId}`;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(taskRoom).to(workspaceRoom).emit('task:comment:added', {
        taskId,
        comment,
        addedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Subtask added
    socket.on('task:subtask:add', (data: { taskId: string; subtask: any; workspaceId: string }) => {
      const { taskId, subtask, workspaceId } = data;
      const workspaceRoom = `workspace:${workspaceId}`;
      
      taskNamespace.to(workspaceRoom).emit('task:subtask:added', {
        taskId,
        subtask,
        addedBy: socket.userId,
        timestamp: new Date().toISOString(),
      });
    });
  });
};

