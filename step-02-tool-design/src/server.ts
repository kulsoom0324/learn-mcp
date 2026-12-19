import { env } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/server";
import { registerCreateNote } from "./tools/create-note";
import { registerDeleteNote } from "./tools/delete-note";
import { registerGetNote } from "./tools/get-note";
import { registerListNotes } from "./tools/list-notes";

/**
 * Builds a brand-new MCP server. createMcpHandler calls this once per request,
 * so nothing a request does can leak into another one. The notes themselves are
 * in KV (env.NOTES), never in this Worker's memory.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-02",
    version: "0.1.0",
  });

  registerListNotes(server, env.NOTES);
  registerGetNote(server, env.NOTES);
  registerCreateNote(server, env.NOTES);
  registerDeleteNote(server, env.NOTES);

  return server;
}
