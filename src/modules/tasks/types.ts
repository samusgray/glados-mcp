export interface Column {
  id: string;
  boardId: string;
  name: string;
  statusKey?: string;
  color: string;
  sortOrder: number;
  createdAt: string;
}

export interface Board {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  columns?: Column[];
}

export interface Comment {
  id: string;
  taskId: string;
  text: string;
  author: "user" | "assistant";
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  assignee: "user" | "assistant";
  status: string;
  priority: "low" | "medium" | "high";
  category: string | null;
  dueDate: string | null;
  unsupervised: boolean;
  blocked: boolean;
  boardId: string | null;
  columnId: string | null;
  createdAt: string;
  updatedAt: string;
  comments?: Comment[];
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  boardId?: string;
  columnId?: string;
  priority?: "low" | "medium" | "high";
  assignee?: "user" | "assistant";
  dueDate?: string;
  category?: string;
  unsupervised?: boolean;
  blocked?: boolean;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  assignee?: "user" | "assistant";
  dueDate?: string;
  category?: string;
  unsupervised?: boolean;
  blocked?: boolean;
  status?: string;
}

export interface ListTasksFilters {
  boardId?: string;
  columnId?: string;
  status?: string;
  assignee?: "user" | "assistant";
}
