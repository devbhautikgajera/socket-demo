# Architecture Documentation

## System Architecture

### High-Level Overview

```
┌─────────────────┐
│   React Client  │
│   (Frontend)    │
└────────┬────────┘
         │
         │ HTTP/REST API
         │ WebSocket (Socket.io)
         │
┌────────▼────────┐
│  Express Server │
│   (Backend)     │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│  MongoDB│ │ Redis │
│  (DB)  │ │(Cache)│
└────────┘ └───────┘
```

## Socket.io Architecture

### Namespace Structure

1. **Workspace Namespace** (`/workspace`)
   - Purpose: Real-time workspace collaboration
   - Rooms: `workspace:{workspaceId}`
   - Events:
     - `workspace:join` / `workspace:leave`
     - `workspace:update`
     - `workspace:member:added` / `workspace:member:removed` / `workspace:member:updated`

2. **Task Namespace** (`/task`)
   - Purpose: Real-time task management
   - Rooms: `task:{taskId}`, `workspace:{workspaceId}`
   - Events:
     - `task:create` / `task:update` / `task:delete`
     - `task:assign` / `task:status:change`
     - `task:comment:add` / `task:subtask:add`

3. **Chat Namespace** (`/chat`)
   - Purpose: Real-time messaging
   - Rooms: `channel:{channelId}`, `dm:{userId1}:{userId2}`
   - Events:
     - `chat:message:send` / `chat:message:receive`
     - `chat:typing:start` / `chat:typing:stop`
     - `chat:message:edit` / `chat:message:delete`
     - `chat:reaction:add`

4. **Notification Namespace** (`/notification`)
   - Purpose: Real-time notifications
   - Rooms: `user:{userId}`
   - Events:
     - `notification:new`
     - `notification:read` / `notification:read:all`

## Authentication Flow

### REST API Authentication
1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. Server returns JWT access token and refresh token
3. Client stores tokens in localStorage
4. Client includes access token in `Authorization: Bearer <token>` header for all API requests

### Socket.io Authentication
1. Client connects to socket namespace with token in handshake:
   ```typescript
   io('/workspace', {
     auth: { token: accessToken }
   })
   ```
2. Server validates token in `socketAuthMiddleware`
3. Server attaches user info to socket instance
4. Socket is now authenticated and can emit/receive events

### Token Refresh
1. When access token expires (401 response)
2. Client automatically calls `/api/auth/refresh` with refresh token
3. Server returns new access token
4. Client updates stored token and retries original request

## Data Flow

### Creating a Task
```
1. User creates task in UI
2. Frontend calls POST /api/tasks
3. Backend saves task to database
4. Backend emits socket event: task:create
5. All connected clients in workspace receive task:created event
6. UI updates in real-time
```

### Real-time Updates
```
1. User A updates task
2. Frontend emits socket event: task:update
3. Backend validates and processes update
4. Backend saves to database
5. Backend broadcasts task:updated to workspace room
6. All users (including User A) receive update
7. UI updates automatically
```

## Security Considerations

### JWT Security
- Tokens stored in localStorage (consider httpOnly cookies for production)
- Access tokens expire in 7 days
- Refresh tokens expire in 30 days
- Tokens include minimal user info (userId, email, name)

### Socket Security
- All socket connections require authentication
- Socket middleware validates JWT on connection
- Room-based access control (users can only join authorized rooms)
- Input validation on all socket events

### API Security
- Helmet.js for HTTP headers
- CORS configured for specific origins
- Rate limiting (to be implemented)
- Input validation with Zod
- SQL injection prevention (using Mongoose/parameterized queries)

## Scalability Considerations

### Horizontal Scaling
- Socket.io with Redis adapter for multi-server support
- Sticky sessions or Redis pub/sub for socket events
- Database connection pooling
- Stateless API design (JWT tokens)

### Performance Optimization
- Room-based broadcasting (only send to relevant users)
- Event debouncing for high-frequency updates
- Pagination for large data sets
- Caching frequently accessed data (Redis)

## Database Schema (MongoDB)

### User
```typescript
{
  _id: ObjectId,
  email: string,
  name: string,
  password: string (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Workspace
```typescript
{
  _id: ObjectId,
  name: string,
  description: string,
  ownerId: ObjectId,
  members: [{
    userId: ObjectId,
    role: string,
    joinedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Task
```typescript
{
  _id: ObjectId,
  title: string,
  description: string,
  status: string,
  priority: string,
  assigneeId: ObjectId,
  workspaceId: ObjectId,
  parentTaskId: ObjectId,
  dueDate: Date,
  tags: [string],
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### Message
```typescript
{
  _id: ObjectId,
  message: string,
  senderId: ObjectId,
  channelId: ObjectId,
  workspaceId: ObjectId,
  attachments: [{
    filename: string,
    url: string,
    type: string
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## Best Practices Implemented

1. **Type Safety**: Full TypeScript coverage
2. **Separation of Concerns**: Clear separation between routes, controllers, services, and sockets
3. **Error Handling**: Centralized error handling middleware
4. **Code Organization**: Modular structure with clear responsibilities
5. **Security**: JWT authentication, input validation, CORS
6. **Scalability**: Room-based architecture, stateless design
7. **Maintainability**: Consistent naming, clear file structure

## Future Enhancements

1. **Testing**: Unit tests, integration tests, E2E tests
2. **Monitoring**: Logging, error tracking (Sentry), metrics
3. **CI/CD**: Automated testing and deployment
4. **Documentation**: API documentation (Swagger/OpenAPI)
5. **Advanced Features**: 
   - File uploads
   - Real-time presence (online/offline)
   - Activity feed
   - Search functionality
   - Integrations (Slack, GitHub, etc.)

