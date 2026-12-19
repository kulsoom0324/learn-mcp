import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// The 2026-07-28 spec has no initialize handshake and no session: every request
// carries its protocol version and the client's capabilities in params._meta,
// and repeats the method (and tool name) in standard headers.
const PROTOCOL_VERSION = "2026-07-28";

function callGreet(id: number, name: string): Promise<Response> {
  // cf's generated types mark the default export as optional; our Worker always has one.
  return exports.default!.fetch("https://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "Mcp-Method": "tools/call",
      "Mcp-Name": "greet",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        name: "greet",
        arguments: { name },
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientCapabilities": {},
          "io.modelcontextprotocol/clientInfo": { name: "stateless-test", version: "1.0.0" },
        },
      },
    }),
  });
}

// The server may answer with plain JSON or with a short SSE stream; accept both.
async function readJsonRpc(response: Response): Promise<{ id: number; result: { structuredContent: { greeting: string } } }> {
  const text = await response.text();
  if (response.headers.get("Content-Type")?.includes("text/event-stream")) {
    const data = text
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice("data:".length).trim())
      .join("");
    return JSON.parse(data);
  }
  return JSON.parse(text);
}

describe("stateless /mcp", () => {
  it("answers 20 concurrent greet calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

    // Send all 20 at once, so the requests overlap inside one isolate. If anything
    // request-specific lived in module scope, replies would get mixed up here.
    const responses = await Promise.all(names.map((name, i) => callGreet(i + 1, name)));

    for (const [i, response] of responses.entries()) {
      expect(response.status, `request ${i + 1}`).toBe(200);
      const message = await readJsonRpc(response);
      expect(message.id).toBe(i + 1);
      const greeting = message.result.structuredContent.greeting;
      expect(greeting).toContain(names[i]);
      // No other user's name may appear. "User1" is a prefix of "User10", so match whole words.
      for (const other of names) {
        if (other !== names[i]) expect(greeting).not.toMatch(new RegExp(`\\b${other}\\b`));
      }
    }
    // The first request loads the Worker bundle, which can take several seconds on a
    // slow disk (for example a OneDrive folder under WSL), so allow more than the 5 s default.
  }, 30_000);
});
