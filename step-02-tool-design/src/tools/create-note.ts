import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { createNote, NoteBody, NoteCategory, NoteSummary, NoteTitle } from "../notes";
import { withStorageErrors } from "./errors";

const CreateNoteInput = z.strictObject({
  title: NoteTitle.describe(
    "A short title that names the customer or contact, for example \"Ali at Karachi Foods: price list\".",
  ),
  body: NoteBody.describe(
    "The note itself: what happened and what comes next, for example \"Called Ali. Wants a price list on Friday.\"",
  ),
  category: NoteCategory.default("general").describe(
    "call: a phone call that happened. meeting: a visit or meeting. follow_up: something still to do. " +
      "general: anything else.",
  ),
});

export function registerCreateNote(server: McpServer, kv: KVNamespace): void {
  server.registerTool(
    "create_note",
    {
      title: "Create a note",
      description:
        "Creates and saves a new account note about a customer, such as a call, a meeting or a follow-up, and " +
        "returns its ID. Use it when the user wants to write down, save or remember something about an account. " +
        "It always adds a new note and cannot change an existing one.",
      inputSchema: CreateNoteInput,
      // The body is left out: the model has just written it, so sending it back wastes tokens.
      outputSchema: NoteSummary,
      // Not idempotent: calling it twice saves two notes.
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input) =>
      withStorageErrors("The note may not have been saved. Use list_notes to check before trying again, so it is not saved twice.", async () => {
        const { body: _body, ...summary } = await createNote(kv, input);
        return {
          content: [{ type: "text", text: `Created note ${summary.id}: "${summary.title}" (${summary.category}).` }],
          structuredContent: summary,
        };
      }),
  );
}
