import { describe, it, expect, vi } from "vitest";
import { TasksClient } from "./client.js";
import type { HttpClient } from "../../http.js";

function fakeHttp() {
  return { request: vi.fn().mockResolvedValue({ ok: true }) } as unknown as HttpClient & {
    request: ReturnType<typeof vi.fn>;
  };
}

describe("TasksClient", () => {
  it("listBoards GETs /api/mcp/tasks/boards", async () => {
    const http = fakeHttp();
    await new TasksClient(http).listBoards();
    expect(http.request).toHaveBeenCalledWith("GET", "/api/mcp/tasks/boards");
  });

  it("listColumns passes boardId as a query param", async () => {
    const http = fakeHttp();
    await new TasksClient(http).listColumns("b1");
    expect(http.request).toHaveBeenCalledWith("GET", "/api/mcp/tasks/columns", {
      query: { boardId: "b1" },
    });
  });

  it("listTasks forwards filters as query", async () => {
    const http = fakeHttp();
    await new TasksClient(http).listTasks({ boardId: "b1", status: "qa" });
    expect(http.request).toHaveBeenCalledWith("GET", "/api/mcp/tasks", {
      query: { boardId: "b1", columnId: undefined, status: "qa", assignee: undefined },
    });
  });

  it("getTask passes id", async () => {
    const http = fakeHttp();
    await new TasksClient(http).getTask("t1");
    expect(http.request).toHaveBeenCalledWith("GET", "/api/mcp/tasks/get", {
      query: { id: "t1" },
    });
  });

  it("createTask POSTs the input as body", async () => {
    const http = fakeHttp();
    await new TasksClient(http).createTask({ title: "Do it" });
    expect(http.request).toHaveBeenCalledWith("POST", "/api/mcp/tasks", {
      body: { title: "Do it" },
    });
  });

  it("updateTask PATCHes with id query and patch body", async () => {
    const http = fakeHttp();
    await new TasksClient(http).updateTask("t1", { title: "New" });
    expect(http.request).toHaveBeenCalledWith("PATCH", "/api/mcp/tasks/update", {
      query: { id: "t1" },
      body: { title: "New" },
    });
  });

  it("moveTask POSTs id query and columnId body", async () => {
    const http = fakeHttp();
    await new TasksClient(http).moveTask("t1", "col9");
    expect(http.request).toHaveBeenCalledWith("POST", "/api/mcp/tasks/move", {
      query: { id: "t1" },
      body: { columnId: "col9" },
    });
  });

  it("deleteTask DELETEs with id query", async () => {
    const http = fakeHttp();
    await new TasksClient(http).deleteTask("t1");
    expect(http.request).toHaveBeenCalledWith("DELETE", "/api/mcp/tasks/delete", {
      query: { id: "t1" },
    });
  });

  it("listComments GETs with taskId query", async () => {
    const http = fakeHttp();
    await new TasksClient(http).listComments("t1");
    expect(http.request).toHaveBeenCalledWith("GET", "/api/mcp/tasks/comments", {
      query: { taskId: "t1" },
    });
  });

  it("addComment POSTs taskId query and text body", async () => {
    const http = fakeHttp();
    await new TasksClient(http).addComment("t1", "looks good");
    expect(http.request).toHaveBeenCalledWith("POST", "/api/mcp/tasks/comments", {
      query: { taskId: "t1" },
      body: { text: "looks good" },
    });
  });
});
