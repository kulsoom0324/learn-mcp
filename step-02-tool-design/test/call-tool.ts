import { exports } from "cloudflare:workers";

// The 2026-07-28 spec has no initialize handshake and no session: every request
// carries its protocol version and the client's capabilities in params._meta,
// and repeats the method (and tool name) in standard headers.
const PROTOCOL_VERSION = "2026-07-28";

/** Sends one request to the Worker's real /mcp endpoint, as a client would. */
async function request<T>(id: number, method: string, params: Record<string, unknown> = {}): Promise<T> {
  // cf's generated types mark the default export as optional; our Worker always has one.
  const response = await exports.default!.fetch("https://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "Mcp-Method": method,
      ...(typeof params.name === "string" ? { "Mcp-Name": params.name } : {}),
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method,
      params: {
        ...params,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    }),
  });
  const message = await response.json<{ id: number; result?: T; error?: { message: string } }>();
  if (!message.result) throw new Error(`${method} failed (${response.status}): ${message.error?.message}`);
  if (message.id !== id) throw new Error(`Sent request ${id} but got the reply to ${message.id}`);
  return message.result;
}

export interface ToolReply {
  text: string;
  structured?: Record<string, unknown>;
  isError: boolean;
}

export async function callTool(name: string, args: Record<string, unknown>, id = 1): Promise<ToolReply> {
  const result = await request<{
    content: { text: string }[];
    structuredContent?: Record<string, unknown>;
    isError?: boolean;
  }>(id, "tools/call", { name, arguments: args });
  return { text: result.content[0].text, structured: result.structuredContent, isError: result.isError ?? false };
}

export interface ListedTool {
  name: string;
  outputSchema?: object;
  annotations?: Record<string, boolean>;
}

export async function listTools(): Promise<ListedTool[]> {
  return (await request<{ tools: ListedTool[] }>(1, "tools/list")).tools;
}
