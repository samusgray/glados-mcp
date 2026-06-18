import { describe, it, expect, vi } from "vitest";
import { buildTaskTools } from "./tools.js";
import type { TasksClient } from "./client.js";

function toolMap(client: TasksClient) {
  const tools = buildTaskTools(client);
  return Object.fromEntries(tools.map((t) => [t.name, t]));
}

describe("buildTaskTools", () => {
  it("registers all ten tasks_* tools with descriptions", () => {
    const tools = buildTaskTools({} as TasksClient);
    const names = tools.map((t) => t.name).sort();
    expect(names).toEqual(
      [
        "tasks_add_comment",
        "tasks_create",
        "tasks_delete",
        "tasks_get",
        "tasks_list",
        "tasks_list_boards",
        "tasks_list_columns",
        "tasks_list_comments",
        "tasks_move",
        "tasks_update",
      ].sort(),
    );
    for (const t of tools) {
      expect(t.name.startsWith("tasks_")).toBe(true);
      expect(t.description.length).toBeGreaterThan(0);
    }
  });

  it("tasks_list_boards handler calls client and returns JSON text", async () => {
    const client = { listBoards: vi.fn().mockResolvedValue([{ id: "b1" }]) } as unknown as TasksClient;
    const res = await toolMap(client).tasks_list_boards.handler({});
    expect((client as any).listBoards).toHaveBeenCalled();
    expect(res.content[0].text).toBe(JSON.stringify([{ id: "b1" }], null, 2));
    expect(res.isError).toBeFalsy();
  });

  it("tasks_move handler forwards id and columnId", async () => {
    const client = { moveTask: vi.fn().mockResolvedValue({ id: "t1" }) } as unknown as TasksClient;
    await toolMap(client).tasks_move.handler({ id: "t1", columnId: "c9" });
    expect((client as any).moveTask).toHaveBeenCalledWith("t1", "c9");
  });

  it("tasks_add_comment handler forwards taskId and text", async () => {
    const client = { addComment: vi.fn().mockResolvedValue({ id: "cm1" }) } as unknown as TasksClient;
    await toolMap(client).tasks_add_comment.handler({ taskId: "t1", text: "hi" });
    expect((client as any).addComment).toHaveBeenCalledWith("t1", "hi");
  });

  it("returns isError content when the client throws", async () => {
    const client = {
      listBoards: vi.fn().mockRejectedValue(new Error("MCP token invalid or expired")),
    } as unknown as TasksClient;
    const res = await toolMap(client).tasks_list_boards.handler({});
    expect(res.isError).toBe(true);
    expect(res.content[0].text).toMatch(/token invalid/);
  });
});
