// src/server.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Config } from "./config.js";
import { HttpClient } from "./http.js";
import { TasksClient } from "./modules/tasks/client.js";
import { buildTaskTools } from "./modules/tasks/tools.js";

export function createServer(config: Config): McpServer {
  const server = new McpServer({ name: "glados-tasks", version: "1.0.0" });

  const http = new HttpClient(config.apiUrl, config.apiToken);
  const tasks = new TasksClient(http);

  for (const tool of buildTaskTools(tasks)) {
    server.tool(tool.name, tool.description, tool.schema, tool.handler);
  }

  return server;
}
