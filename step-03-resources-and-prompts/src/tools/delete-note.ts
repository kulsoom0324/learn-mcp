import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { deleteNote, NoteId, NoteTitle } from "../notes";
import { noteNotFound, withStorageErrors } from "./errors";

const DeleteNoteInput = z.strictObject({
  id: NoteId.describe("The exact ID of the note to delete, as returned by list_notes or create_note. Not its title."),
});

const DeleteNoteOutput = z.object({
  deletedId: NoteId.describe("The ID of the note that was deleted."),
  title: NoteTitle.describe("The deleted note's title, so the user can see what was removed."),
});

export function registerDeleteNote(server: McpServer, kv: KVNamespace): void {
  server.registerTool(
    "delete_note",
    {
      title: "Delete a note",
      description:
        "Deletes one saved note permanently, by its ID. It cannot be undone. Use it only when the user asks to " +
        "delete or remove a specific note. If you only know the title, use list_notes first to find the ID.",
      inputSchema: DeleteNoteInput,
      outputSchema: DeleteNoteOutput,
      // Idempotent: a second call with the same ID deletes nothing more.
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ id }) =>
      withStorageErrors("The note may not have been deleted. Use get_note with the same ID to check before trying again.", async () => {
        const note = await deleteNote(kv, id);
        if (!note) {
          return noteNotFound(id);
        }
        return {
          content: [{ type: "text", text: `Deleted note ${note.id}: "${note.title}".` }],
          structuredContent: { deletedId: note.id, title: note.title },
        };
      }),
  );
}
