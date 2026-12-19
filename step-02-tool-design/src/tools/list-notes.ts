import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { listNotes, NoteSummary } from "../notes";
import { withStorageErrors } from "./errors";

const ListNotesInput = z.strictObject({
  limit: z.number().int().min(1).max(50).default(20).describe("How many notes to return, from 1 to 50."),
  cursor: z
    .string()
    .min(1)
    .max(1024)
    .optional()
    .describe("The next-page cursor from an earlier list_notes result. Leave it out for the newest notes."),
});

const ListNotesOutput = z.object({
  notes: z.array(NoteSummary).describe("One page of notes, newest first, without their full text."),
  nextCursor: z.string().optional().describe("Pass this as cursor to get the next page. Missing on the last page."),
});

const EXPIRED_CURSOR = "The cursor may be wrong or out of date. Call list_notes without a cursor to start from the newest notes.";

export function registerListNotes(server: McpServer, kv: KVNamespace): void {
  server.registerTool(
    "list_notes",
    {
      title: "List notes",
      description:
        "Lists saved account notes, newest first, with each note's ID, title, category and date. Use it to " +
        "browse recent notes or to find the ID of a note. Does not return the full text: use get_note for that.",
      inputSchema: ListNotesInput,
      outputSchema: ListNotesOutput,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ limit, cursor }) =>
      withStorageErrors(cursor ? EXPIRED_CURSOR : "Nothing was changed. Try again in a moment.", async () => {
        const { notes, nextCursor } = await listNotes(kv, { limit, cursor });
        const lines = notes.map((note) => `- ${note.id} | ${note.createdAt} | ${note.category} | ${note.title}`);
        // An empty page after a cursor doesn't mean there are no notes, so don't say that.
        if (notes.length === 0) lines.push(cursor ? `No notes on this page. ${EXPIRED_CURSOR}` : "No notes found.");
        if (nextCursor) lines.push(`More notes are available. Next cursor: ${nextCursor}`);
        return {
          content: [{ type: "text", text: lines.join("\n") }],
          structuredContent: { notes, nextCursor },
        };
      }),
  );
}
