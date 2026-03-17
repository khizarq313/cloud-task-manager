export interface TaskItem {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskPayload {
  title: string;
  notes: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
