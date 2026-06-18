import { describe, it, expect } from "vitest";
import { createServer } from "./server.js";

describe("createServer", () => {
  it("builds an McpServer without throwing for valid config", () => {
    const server = createServer({ apiUrl: "https://glados.sh", apiToken: "gmcp_x" });
    expect(server).toBeDefined();
    // McpServer exposes a connect method used to attach a transport.
    expect(typeof (server as any).connect).toBe("function");
  });

  it("registers all tools without throwing", () => {
    const cfg = { apiUrl: "https://glados.sh", apiToken: "gmcp_x" };
    expect(() => createServer(cfg)).not.toThrow();
  });
});
