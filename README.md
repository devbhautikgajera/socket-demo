# ClickUp-like Project Management Platform

A real-time collaborative project management platform built with Node.js, React, TypeScript, Socket.io, and JWT authentication.

## 🏗️ Architecture Overview

### Tech Stack

**Backend:**
- Node.js + Express
- Socket.io (WebSocket real-time communication)
- TypeScript
- JWT (JSON Web Tokens) for authentication
- MongoDB/PostgreSQL (database - to be configured)
- Redis (optional, for session management and caching)

**Frontend:**
- React 18+
- TypeScript
- Socket.io Client
- React Router (routing)
- Zustand/Redux (state management)
- Tailwind CSS / Material-UI (styling)

### Project Structure

```
socket-demo/
├── backend/                 # Node.js backend server
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware (auth, validation, etc.)
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── sockets/        # Socket.io handlers
│   │   │   ├── namespaces/
│   │   │   │   ├── workspace.namespace.ts
│   │   │   │   ├── task.namespace.ts
│   │   │   │   ├── chat.namespace.ts
│   │   │   │   └── notification.namespace.ts
│   │   │   ├── middleware/
│   │   │   │   └── socketAuth.middleware.ts
│   │   │   └── socket.server.ts
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── server.ts       # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API and Socket services
│   │   ├── store/         # State management
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # Utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                  # Shared types and utilities
│   └── types/
│       ├── workspace.types.ts
│       ├── task.types.ts
│       ├── chat.types.ts
│       └── notification.types.ts
│
└── README.md
```

## 🔌 Socket.io Architecture

### Namespaces

1. **Workspace Namespace** (`/workspace`)
   - Real-time workspace updates
   - Member join/leave events
   - Workspace settings changes
   - Permission updates

2. **Task Namespace** (`/task`)
   - Task creation, updates, deletion
   - Task assignment changes
   - Task status updates
   - Task comments
   - Task dependencies

3. **Chat Namespace** (`/chat`)
   - Direct messages
   - Channel messages
   - Typing indicators
   - Message reactions
   - File sharing

4. **Notification Namespace** (`/notification`)
   - Real-time notifications
   - Notification read status
   - Notification preferences

### Socket Events

#### Workspace Events
- `workspace:join` - Join a workspace room
- `workspace:leave` - Leave a workspace room
- `workspace:update` - Workspace updated
- `workspace:member:added` - New member added
- `workspace:member:removed` - Member removed
- `workspace:member:updated` - Member permissions updated

#### Task Events
- `task:create` - New task created
- `task:update` - Task updated
- `task:delete` - Task deleted
- `task:assign` - Task assigned to user
- `task:status:change` - Task status changed
- `task:comment:add` - Comment added to task
- `task:subtask:add` - Subtask added

#### Chat Events
- `chat:message:send` - Send a message
- `chat:message:receive` - Receive a message
- `chat:typing:start` - User started typing
- `chat:typing:stop` - User stopped typing
- `chat:message:edit` - Message edited
- `chat:message:delete` - Message deleted
- `chat:reaction:add` - Reaction added to message

#### Notification Events
- `notification:new` - New notification received
- `notification:read` - Notification marked as read
- `notification:read:all` - All notifications marked as read

## 🔐 Authentication Flow

1. User logs in via REST API → receives JWT token
2. Client stores JWT token (localStorage/httpOnly cookie)
3. Socket connection includes JWT in handshake/auth
4. Server validates JWT on socket connection
5. Server associates socket with user ID
6. User joins appropriate rooms based on permissions

## 📋 Features

### Core Features
- ✅ User authentication (JWT)
- ✅ Workspace management
- ✅ Task management with real-time updates
- ✅ Real-time chat (DM and channels)
- ✅ Real-time notifications
- ✅ User presence (online/offline status)
- ✅ File uploads (for tasks and chat)

### Advanced Features (Future)
- Task dependencies and Gantt charts
- Time tracking
- Calendar integration
- Advanced search
- Activity feed
- Custom fields
- Integrations (Slack, GitHub, etc.)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB (or PostgreSQL if preferred)
- Redis (optional, for horizontal scaling)

### Installation

1. Clone the repository
   ```bash
   git clone <repository-url>
   cd socket-demo
   ```

2. Install all dependencies (root, backend, and frontend):
   ```bash
   npm run install:all
   ```
   
   Or install individually:
   ```bash
   # Install root dependencies (concurrently)
   npm install
   
   # Install backend dependencies
   npm run install:backend
   
   # Install frontend dependencies
   npm run install:frontend
   ```

3. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env` and configure
   - Copy `frontend/.env.example` to `frontend/.env` and configure

4. Start MongoDB (if using):
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo
   
   # Or use your local MongoDB installation
   ```

5. Start both backend and frontend (recommended):
   ```bash
   npm run dev
   ```
   This will start:
   - Backend on `http://localhost:5000`
   - Frontend on `http://localhost:3000`

   Or start them separately:
   ```bash
   # Terminal 1 - Backend
   npm run dev:backend
   
   # Terminal 2 - Frontend
   npm run dev:frontend
   ```

6. Open your browser and navigate to `http://localhost:3000`

### Available Scripts

**Root Level (from project root):**
- `npm run install:all` - Install all dependencies (root, backend, frontend)
- `npm run dev` - Start both backend and frontend in development mode
- `npm run build` - Build both backend and frontend
- `npm run start` - Start both backend and frontend in production mode
- `npm run lint` - Lint both backend and frontend
- `npm run type-check` - Type check both backend and frontend
- `npm run clean` - Clean node_modules and dist folders

**Backend Only:**
- `npm run dev:backend` - Start backend in development mode
- `npm run build:backend` - Build backend
- `npm run start:backend` - Start backend in production mode
- `npm run lint:backend` - Lint backend code
- `npm run type-check:backend` - Type check backend code

**Frontend Only:**
- `npm run dev:frontend` - Start frontend in development mode
- `npm run build:frontend` - Build frontend
- `npm run start:frontend` - Preview frontend build
- `npm run lint:frontend` - Lint frontend code
- `npm run type-check:frontend` - Type check frontend code

## 📝 Best Practices

1. **Type Safety**: Full TypeScript coverage
2. **Error Handling**: Comprehensive error handling and logging
3. **Security**: JWT validation, input sanitization, rate limiting
4. **Scalability**: Room-based socket architecture, Redis for horizontal scaling
5. **Code Organization**: Modular structure, separation of concerns
6. **Testing**: Unit tests, integration tests, E2E tests
7. **Documentation**: Inline documentation, API docs
8. **Performance**: Connection pooling, efficient queries, caching

## 🔒 Security Considerations

- JWT token expiration and refresh
- Socket authentication middleware
- Input validation and sanitization
- Rate limiting on API and socket events
- CORS configuration
- Environment variable security
- SQL injection prevention (if using SQL)
- XSS prevention

## 📚 Next Steps

1. Set up database schema
2. Implement authentication endpoints
3. Create socket namespaces
4. Build React components
5. Implement state management
6. Add testing framework
7. Set up CI/CD pipeline

