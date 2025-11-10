export enum NotificationType {
  TASK_ASSIGNED = 'task_assigned',
  TASK_UPDATED = 'task_updated',
  TASK_COMMENT = 'task_comment',
  MENTION = 'mention',
  WORKSPACE_INVITE = 'workspace_invite',
  MEMBER_JOINED = 'member_joined',
  DEADLINE_REMINDER = 'deadline_reminder',
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  userId: string;
  read: boolean;
  data?: any; // Additional data specific to notification type
  createdAt: string;
  readAt?: string;
}

