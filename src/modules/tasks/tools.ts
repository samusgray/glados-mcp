import { z } from "zod";
import type { TasksClient } from "./client.js";

export interface ToolDef {
  name: string;
  description: string;
  schema: z.ZodRawShape;
  handler: (
    args: any,
  ) => Promise<{ content: { type: "text"; text: string }[]; isError?: boolean }>;
}

const priority = z.enum(["low", "medium", "high"]);
const assignee = z.enum(["user", "assistant"]);

function ok(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

// Wraps a handler so thrown errors become clean tool errors (no token leakage).
function safe(
  fn: (args: any) => Promise<{ content: { type: "text"; text: string }[] }>,
): ToolDef["handler"] {
  return async (args: any) => {
    try {
      return await fn(args);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: message }], isError: true };
    }
  };
}

export function buildTaskTools(client: TasksClient): ToolDef[] {
  return [
    {
      name: "tasks_list_boards",
      description: "List the user's task boards (kanban boards).",
      schema: {},
      handler: safe(async () => ok(await client.listBoards())),
    },
    {
      name: "tasks_list_columns",
      description:
        "List the columns of a board, including each column's statusKey. Call this before tasks_move or tasks_create to get a valid columnId (column ids are dynamic and per-user).",
      schema: { boardId: z.string().describe("The board id") },
      handler: safe(async (a) => ok(await client.listColumns(a.boardId))),
    },
    {
      name: "tasks_list",
      description:
        "List tasks, optionally filtered by board, column, status, or assignee.",
      schema: {
        boardId: z.string().optional(),
        columnId: z.string().optional(),
        status: z.string().optional(),
        assignee: assignee.optional(),
      },
      handler: safe(async (a) =>
        ok(
          await client.listTasks({
            boardId: a.boardId,
            columnId: a.columnId,
            status: a.status,
            assignee: a.assignee,
          }),
        ),
      ),
    },
    {
      name: "tasks_get",
      description: "Get a single task by id, including its comments.",
      schema: { id: z.string() },
      handler: safe(async (a) => ok(await client.getTask(a.id))),
    },
    {
      name: "tasks_create",
      description:
        "Create a task. If boardId/columnId are omitted, the server places it on the default board.",
      schema: {
        title: z.string(),
        description: z.string().optional(),
        boardId: z.string().optional(),
        columnId: z.string().optional(),
        priority: priority.optional(),
        assignee: assignee.optional(),
        dueDate: z.string().optional().describe("ISO date string"),
        category: z.string().optional(),
        unsupervised: z.boolean().optional(),
        blocked: z.boolean().optional(),
      },
      handler: safe(async (a) =>
        ok(
          await client.createTask({
            title: a.title,
            description: a.description,
            boardId: a.boardId,
            columnId: a.columnId,
            priority: a.priority,
            assignee: a.assignee,
            dueDate: a.dueDate,
            category: a.category,
            unsupervised: a.unsupervised,
            blocked: a.blocked,
          }),
        ),
      ),
    },
    {
      name: "tasks_update",
      description:
        "Update fields of a task (not its column — use tasks_move to change column).",
      schema: {
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        priority: priority.optional(),
        assignee: assignee.optional(),
        dueDate: z.string().optional(),
        category: z.string().optional(),
        unsupervised: z.boolean().optional(),
        blocked: z.boolean().optional(),
        status: z.string().optional(),
      },
      handler: safe(async (a) => {
        const { id, ...patch } = a;
        return ok(await client.updateTask(id, patch));
      }),
    },
    {
      name: "tasks_move",
      description:
        "Move a task to a column. The server sets the task's column and syncs its status from the column's statusKey. Use tasks_list_columns to find the columnId.",
      schema: { id: z.string(), columnId: z.string() },
      handler: safe(async (a) => ok(await client.moveTask(a.id, a.columnId))),
    },
    {
      name: "tasks_delete",
      description: "Delete a task by id.",
      schema: { id: z.string() },
      handler: safe(async (a) => ok(await client.deleteTask(a.id))),
    },
    {
      name: "tasks_list_comments",
      description: "List the comments on a task.",
      schema: { taskId: z.string() },
      handler: safe(async (a) => ok(await client.listComments(a.taskId))),
    },
    {
      name: "tasks_add_comment",
      description:
        "Add a comment to a task. Comments are attributed to the assistant (shown as GLaDOS in the app).",
      schema: { taskId: z.string(), text: z.string() },
      handler: safe(async (a) => ok(await client.addComment(a.taskId, a.text))),
    },
  ];
}
