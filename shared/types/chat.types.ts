export interface ChatMessage {
  id: string;
  message: string;
  senderId: string;
  sender: {
    id: string;
    email: string;
    name: string;
  };
  channelId?: string;
  userId?: string; // For DM
  workspaceId: string;
  attachments?: Attachment[];
  reactions?: MessageReaction[];
  editedAt?: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
}

export interface MessageReaction {
  emoji: string;
  userId: string;
  createdAt: string;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  workspaceId: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TypingIndicator {
  userId: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

