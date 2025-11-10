import { io, Socket } from 'socket.io-client';
import { socketAuthMiddleware } from '../middleware/socketAuth.middleware';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  private workspaceSocket: Socket | null = null;
  private taskSocket: Socket | null = null;
  private chatSocket: Socket | null = null;
  private notificationSocket: Socket | null = null;

  private createSocket(namespace: string): Socket {
    const token = localStorage.getItem('accessToken');
    
    return io(`${SOCKET_URL}${namespace}`, {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });
  }

  connectWorkspace(): Socket {
    if (!this.workspaceSocket || !this.workspaceSocket.connected) {
      this.workspaceSocket = this.createSocket('/workspace');
    }
    return this.workspaceSocket;
  }

  connectTask(): Socket {
    if (!this.taskSocket || !this.taskSocket.connected) {
      this.taskSocket = this.createSocket('/task');
    }
    return this.taskSocket;
  }

  connectChat(): Socket {
    if (!this.chatSocket || !this.chatSocket.connected) {
      this.chatSocket = this.createSocket('/chat');
    }
    return this.chatSocket;
  }

  connectNotification(): Socket {
    if (!this.notificationSocket || !this.notificationSocket.connected) {
      this.notificationSocket = this.createSocket('/notification');
    }
    return this.notificationSocket;
  }

  disconnectAll(): void {
    this.workspaceSocket?.disconnect();
    this.taskSocket?.disconnect();
    this.chatSocket?.disconnect();
    this.notificationSocket?.disconnect();
    
    this.workspaceSocket = null;
    this.taskSocket = null;
    this.chatSocket = null;
    this.notificationSocket = null;
  }

  getWorkspaceSocket(): Socket | null {
    return this.workspaceSocket;
  }

  getTaskSocket(): Socket | null {
    return this.taskSocket;
  }

  getChatSocket(): Socket | null {
    return this.chatSocket;
  }

  getNotificationSocket(): Socket | null {
    return this.notificationSocket;
  }
}

export const socketService = new SocketService();

