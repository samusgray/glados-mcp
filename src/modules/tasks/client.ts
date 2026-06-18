import type { HttpClient } from "../../http.js";
import type {
  Board,
  Column,
  Comment,
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  ListTasksFilters,
} from "./types.js";

export class TasksClient {
  constructor(private readonly http: HttpClient) {}

  listBoards(): Promise<Board[]> {
    return this.http.request<Board[]>("GET", "/api/mcp/tasks/boards");
  }

  listColumns(boardId: string): Promise<Column[]> {
    return this.http.request<Column[]>("GET", "/api/mcp/tasks/columns", {
      query: { boardId },
    });
  }

  listTasks(filters: ListTasksFilters = {}): Promise<Task[]> {
    return this.http.request<Task[]>("GET", "/api/mcp/tasks", {
      query: {
        boardId: filters.boardId,
        columnId: filters.columnId,
        status: filters.status,
        assignee: filters.assignee,
      },
    });
  }

  getTask(id: string): Promise<Task> {
    return this.http.request<Task>("GET", "/api/mcp/tasks/get", {
      query: { id },
    });
  }

  createTask(input: CreateTaskInput): Promise<Task> {
    return this.http.request<Task>("POST", "/api/mcp/tasks", { body: input });
  }

  updateTask(id: string, patch: UpdateTaskInput): Promise<Task> {
    return this.http.request<Task>("PATCH", "/api/mcp/tasks/update", {
      query: { id },
      body: patch,
    });
  }

  moveTask(id: string, columnId: string): Promise<Task> {
    return this.http.request<Task>("POST", "/api/mcp/tasks/move", {
      query: { id },
      body: { columnId },
    });
  }

  deleteTask(id: string): Promise<{ deleted: boolean }> {
    return this.http.request<{ deleted: boolean }>("DELETE", "/api/mcp/tasks/delete", {
      query: { id },
    });
  }

  listComments(taskId: string): Promise<Comment[]> {
    return this.http.request<Comment[]>("GET", "/api/mcp/tasks/comments", {
      query: { taskId },
    });
  }

  addComment(taskId: string, text: string): Promise<Comment> {
    return this.http.request<Comment>("POST", "/api/mcp/tasks/comments", {
      query: { taskId },
      body: { text },
    });
  }
}
