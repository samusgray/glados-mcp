import { describe, it, expect, vi, afterEach } from "vitest";
import { HttpClient, ApiError } from "./http.js";

function mockFetch(status: number, body: unknown) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response);
}

describe("HttpClient", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
    vi.restoreAllMocks();
  });

  it("sends Bearer auth and returns parsed JSON on 2xx", async () => {
    const f = mockFetch(200, [{ id: "b1" }]);
    globalThis.fetch = f as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "gmcp_secret");

    const result = await c.request("GET", "/api/mcp/tasks/boards");

    expect(result).toEqual([{ id: "b1" }]);
    const [url, init] = f.mock.calls[0];
    expect(url).toBe("https://glados.sh/api/mcp/tasks/boards");
    expect((init as RequestInit).method).toBe("GET");
    const headers = (init as RequestInit).headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer gmcp_secret");
  });

  it("appends only defined query params", async () => {
    const f = mockFetch(200, []);
    globalThis.fetch = f as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");

    await c.request("GET", "/api/mcp/tasks", {
      query: { boardId: "b1", status: undefined, assignee: "user" },
    });

    expect(f.mock.calls[0][0]).toBe(
      "https://glados.sh/api/mcp/tasks?boardId=b1&assignee=user",
    );
  });

  it("serializes a JSON body with content-type", async () => {
    const f = mockFetch(200, { id: "t1" });
    globalThis.fetch = f as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");

    await c.request("POST", "/api/mcp/tasks", { body: { title: "hi" } });

    const init = f.mock.calls[0][1] as RequestInit;
    expect(init.body).toBe(JSON.stringify({ title: "hi" }));
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    );
  });

  it("maps 401 to a clear ApiError without leaking the token", async () => {
    globalThis.fetch = mockFetch(401, { error: "Unauthorized" }) as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "gmcp_secret");

    await expect(c.request("GET", "/api/mcp/tasks/boards")).rejects.toMatchObject({
      status: 401,
    });
    await expect(c.request("GET", "/api/mcp/tasks/boards")).rejects.toThrow(
      /MCP token invalid or expired/,
    );
    await expect(
      c.request("GET", "/api/mcp/tasks/boards"),
    ).rejects.not.toThrow(/gmcp_secret/);
  });

  it("maps 404 to a not-found ApiError", async () => {
    globalThis.fetch = mockFetch(404, { error: "Not found" }) as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");
    await expect(c.request("GET", "/api/mcp/tasks/get", { query: { id: "x" } }))
      .rejects.toThrow(/Not found/);
    await expect(c.request("GET", "/api/mcp/tasks/get", { query: { id: "x" } }))
      .rejects.toMatchObject({ status: 404 });
  });

  it("maps a network failure to a connection ApiError", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("ECONNREFUSED")) as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");
    await expect(c.request("GET", "/api/mcp/tasks/boards")).rejects.toThrow(
      /Could not reach glados\.sh/,
    );
  });

  it("omits empty-string query params from the URL", async () => {
    const f = mockFetch(200, []);
    globalThis.fetch = f as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");

    await c.request("GET", "/api/mcp/tasks", {
      query: { boardId: "", status: "qa" },
    });

    expect(f.mock.calls[0][0]).toBe("https://glados.sh/api/mcp/tasks?status=qa");
  });

  it("maps a generic non-2xx to an ApiError carrying the status", async () => {
    globalThis.fetch = mockFetch(500, { error: "Server Error" }) as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");
    await expect(c.request("GET", "/api/mcp/tasks/boards")).rejects.toMatchObject({
      status: 500,
    });
    await expect(c.request("GET", "/api/mcp/tasks/boards")).rejects.toThrow(/HTTP 500/);
  });

  it("maps a non-JSON 2xx body to a friendly ApiError", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => { throw new SyntaxError("Unexpected token"); },
    } as unknown as Response) as unknown as typeof fetch;
    const c = new HttpClient("https://glados.sh", "t");
    await expect(c.request("GET", "/api/mcp/tasks/boards")).rejects.toThrow(
      /could not be parsed as JSON/,
    );
  });
});
