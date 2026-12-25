export type NotificationType =
  | 'task_deadline'
  | 'task_overdue'
  | 'budget_warning'
  | 'budget_exceeded'
  | 'rsvp_received'
  | 'event_approaching';

export interface AppNotification {
  id: string;
  userId: string;
  eventId?: string;
  eventName?: string;
  type: NotificationType;
  title: string;
  titleHi?: string;
  message: string;
  messageHi?: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}
