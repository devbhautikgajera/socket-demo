# Quick Start Guide

## Project Overview

This is a ClickUp-like project management platform with real-time collaboration features using Socket.io, TypeScript, React, and Node.js.

## Key Features

- ✅ Real-time workspace collaboration
- ✅ Real-time task management
- ✅ Real-time chat (channels and DMs)
- ✅ Real-time notifications
- ✅ JWT authentication
- ✅ TypeScript throughout
- ✅ Modular, scalable architecture

## Socket Namespaces

### 1. Workspace (`/workspace`)
Real-time workspace updates, member management

**Key Events:**
- `workspace:join` - Join a workspace room
- `workspace:leave` - Leave a workspace room
- `workspace:update` - Workspace settings changed
- `workspace:member:added` - New member added
- `workspace:member:removed` - Member removed

### 2. Task (`/task`)
Real-time task updates, assignments, comments

**Key Events:**
- `task:create` - New task created
- `task:update` - Task updated
- `task:delete` - Task deleted
- `task:assign` - Task assigned
- `task:status:change` - Status changed
- `task:comment:add` - Comment added

### 3. Chat (`/chat`)
Real-time messaging, typing indicators

**Key Events:**
- `chat:message:send` - Send message
- `chat:message:receive` - Receive message
- `chat:typing:start` - User typing
- `chat:typing:stop` - User stopped typing
- `chat:message:edit` - Message edited
- `chat:reaction:add` - Reaction added

### 4. Notification (`/notification`)
Real-time notifications

**Key Events:**
- `notification:new` - New notification
- `notification:read` - Mark as read
- `notification:read:all` - Mark all as read

## Usage Examples

### Backend: Emitting Events

```typescript
// In a controller or service
import { io } from '../server';

// Emit to workspace room
io.of('/workspace').to(`workspace:${workspaceId}`).emit('workspace:updated', {
  workspaceId,
  updates: { name: 'New Name' },
  updatedBy: userId,
});
```

### Frontend: Using Sockets

```typescript
import { useSocket } from '../hooks/useSocket';
import { socketService } from '../services/socket.service';

function WorkspaceComponent() {
  const workspaceSocket = useSocket({
    namespace: 'workspace',
    onConnect: (socket) => {
      // Join workspace room
      socket.emit('workspace:join', { workspaceId: 'workspace-123' });
    },
  });

  useEffect(() => {
    if (!workspaceSocket) return;

    // Listen for workspace updates
    workspaceSocket.on('workspace:updated', (data) => {
      console.log('Workspace updated:', data);
    });

    return () => {
      workspaceSocket.off('workspace:updated');
    };
  }, [workspaceSocket]);
}
```

### Frontend: Direct Socket Service Usage

```typescript
import { socketService } from '../services/socket.service';

// Connect to task namespace
const taskSocket = socketService.connectTask();

// Join task room
taskSocket.emit('task:join', { taskId: 'task-123' });

// Listen for task updates
taskSocket.on('task:updated', (data) => {
  console.log('Task updated:', data);
});

// Emit task update
taskSocket.emit('task:update', {
  taskId: 'task-123',
  updates: { status: 'in_progress' },
  workspaceId: 'workspace-123',
});
```

## Authentication Flow

1. **Register/Login** → Get JWT tokens
2. **Store tokens** → localStorage (or httpOnly cookies)
3. **API requests** → Include `Authorization: Bearer <token>` header
4. **Socket connection** → Include token in handshake `auth: { token }`
5. **Token refresh** → Automatically handled by axios interceptor

## Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
MONGODB_URI=mongodb://localhost:27017/socket-demo
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Next Steps

1. **Set up database models** - Create Mongoose schemas for User, Workspace, Task, etc.
2. **Implement controllers** - Complete the REST API endpoints
3. **Add validation** - Use Zod for request validation
4. **Add error handling** - Comprehensive error handling
5. **Add testing** - Unit and integration tests
6. **Add file uploads** - For task attachments and chat files
7. **Add presence** - Online/offline status
8. **Add search** - Full-text search for tasks and messages

## Common Patterns

### Room-based Broadcasting
```typescript
// Only users in the workspace receive the event
io.of('/task').to(`workspace:${workspaceId}`).emit('task:created', taskData);
```

### User-specific Events
```typescript
// Send notification to specific user
io.of('/notification').to(`user:${userId}`).emit('notification:new', notification);
```

### Error Handling
```typescript
socket.on('error', (error) => {
  console.error('Socket error:', error);
  // Handle error (reconnect, show message, etc.)
});
```

## Best Practices

1. **Always clean up** - Remove event listeners on component unmount
2. **Use rooms** - Join/leave rooms appropriately
3. **Validate input** - Validate all socket event data
4. **Handle errors** - Always handle connection errors
5. **Debounce events** - For high-frequency updates (typing indicators)
6. **Use namespaces** - Separate concerns with namespaces
7. **Authenticate** - Always authenticate socket connections

