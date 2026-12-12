import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created once per isolate. It holds only the factory and options, no request
// data: every request gets its own McpServer from createServer().
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/mcp") {
      return mcpHandler(request, env, ctx);
    }
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
