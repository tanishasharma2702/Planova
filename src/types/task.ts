export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface TaskItem {
  id: string;
  eventId: string;
  userId: string;
  title: string;
  category: string;
  deadline: string;
  status?: TaskStatus;
  isCompleted: boolean;
  priority: TaskPriority;
  notes?: string;
}
