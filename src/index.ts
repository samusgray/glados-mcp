#!/usr/bin/env node
// src/index.ts
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { createServer } from "./server.js";

async function main(): Promise<void> {
  let config;
  try {
    config = loadConfig();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`glados-mcp: ${message}\n`);
    process.exit(1);
  }

  const server = createServer(config);
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Server now runs over stdio until the client disconnects.
}

main().catch((err) => {
  process.stderr.write(`glados-mcp: fatal: ${err?.message ?? err}\n`);
  process.exit(1);
});
