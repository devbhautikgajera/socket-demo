import { useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { socketService } from '../services/socket.service';

interface UseSocketOptions {
  namespace: 'workspace' | 'task' | 'chat' | 'notification';
  onConnect?: (socket: Socket) => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

export const useSocket = (options: UseSocketOptions) => {
  const { namespace, onConnect, onDisconnect, onError } = options;
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    let socket: Socket;

    switch (namespace) {
      case 'workspace':
        socket = socketService.connectWorkspace();
        break;
      case 'task':
        socket = socketService.connectTask();
        break;
      case 'chat':
        socket = socketService.connectChat();
        break;
      case 'notification':
        socket = socketService.connectNotification();
        break;
      default:
        throw new Error(`Unknown namespace: ${namespace}`);
    }

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log(`✅ Connected to ${namespace} namespace`);
      onConnect?.(socket);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Disconnected from ${namespace} namespace`);
      onDisconnect?.();
    });

    socket.on('connect_error', (error) => {
      console.error(`❌ Connection error to ${namespace}:`, error);
      onError?.(error);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [namespace, onConnect, onDisconnect, onError]);

  return socketRef.current;
};

