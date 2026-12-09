export type Priority = 'low' | 'medium' | 'high';
export class Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: Priority;
  done: boolean;
  createdAt: string;
  updatedAt: string;
}
