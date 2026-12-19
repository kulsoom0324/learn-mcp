import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

/**
 * A DELIBERATELY BAD version of create_note, for comparison.md. Never register it in
 * src/server.ts. It runs without crashing, which is the point: the design is what's wrong.
 */
export function registerBadCreateNote(server: McpServer, kv: KVNamespace): void {
  server.registerTool(
    "process", // Says nothing about notes, so a search for "note" can't find it.
    {
      // No title, description, output schema or annotations.
      inputSchema: z.object({
        data: z.string(), // Title, body and category all have to be squeezed in here.
        type: z.string().optional(), // Which values are allowed? The model has to guess.
      }),
    },
    async ({ data, type }) => {
      await kv.put(`bad_${crypto.randomUUID()}`, JSON.stringify({ data, type }));
      return { content: [{ type: "text", text: "ok" }] }; // No ID, so the note can't be opened or deleted.
    },
  );
}
