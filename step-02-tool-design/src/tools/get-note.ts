import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { getNote, Note, NoteId } from "../notes";
import { noteNotFound, withStorageErrors } from "./errors";

const GetNoteInput = z.strictObject({
  id: NoteId.describe("The note's ID, as returned by list_notes or create_note. Not its title."),
});

export function registerGetNote(server: McpServer, kv: KVNamespace): void {
  server.registerTool(
    "get_note",
    {
      title: "Get a note",
      description:
        "Gets one saved note by its ID, with its full text. Use it when the user wants to read a note or asks " +
        "what it says. If you only know the title or the customer, use list_notes first to find the ID.",
      inputSchema: GetNoteInput,
      outputSchema: Note,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ id }) =>
      withStorageErrors("Nothing was changed. Try again in a moment.", async () => {
        const note = await getNote(kv, id);
        if (!note) {
          return noteNotFound(id);
        }
        const text = `${note.title}\nID: ${note.id}\nCategory: ${note.category}\nCreated: ${note.createdAt}\n\n${note.body}`;
        return { content: [{ type: "text", text }], structuredContent: note };
      }),
  );
}
