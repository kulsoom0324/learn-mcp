import { z } from "zod";

export const NOTE_CATEGORIES = ["call", "meeting", "follow_up", "general"] as const;

// One set of field rules, reused by every tool that takes or returns them.
export const NoteTitle = z.string().trim().min(1).max(120);
export const NoteBody = z.string().trim().min(1).max(4000);
export const NoteCategory = z.enum(NOTE_CATEGORIES);
export const NoteId = z.string().regex(/^note_[a-z0-9]{15}$/, {
  error: "This is not a note ID. A note ID starts with \"note_\". Use list_notes to find the note's ID from its title.",
});

// The shapes the tools return. The TypeScript types come from the same schemas,
// so the code and the output schema a client sees can't drift apart.
export const NoteSummary = z.object({
  id: NoteId.describe("The note's ID, used by get_note and delete_note."),
  title: NoteTitle,
  category: NoteCategory,
  createdAt: z.string().describe("When the note was created, as an ISO 8601 timestamp in UTC."),
});
export type NoteSummary = z.infer<typeof NoteSummary>;

export const Note = NoteSummary.extend({
  body: NoteBody.describe("The note's full text, as written by a user."),
});
export type Note = z.infer<typeof Note>;

// KV lists keys in alphabetical order only. Counting the time down instead of up
// makes newer notes sort first, so list_notes returns the newest without reading them all.
const MAX_TIME = 36 ** 9 - 1;

function newNoteId(now: number): string {
  const countdown = (MAX_TIME - now).toString(36).padStart(9, "0");
  const random = [...crypto.getRandomValues(new Uint8Array(3))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `note_${countdown}${random}`;
}

export async function createNote(
  kv: KVNamespace,
  input: Pick<Note, "title" | "body" | "category">,
): Promise<Note> {
  const now = new Date();
  const note: Note = { id: newNoteId(now.getTime()), ...input, createdAt: now.toISOString() };
  const { body: _body, ...summary } = note;
  // The summary is stored as key metadata, so listing never has to load note bodies.
  await kv.put(note.id, JSON.stringify(note), { metadata: summary });
  return note;
}

export function getNote(kv: KVNamespace, id: string): Promise<Note | null> {
  return kv.get<Note>(id, "json");
}

export async function listNotes(
  kv: KVNamespace,
  options: { limit: number; cursor?: string },
): Promise<{ notes: NoteSummary[]; nextCursor?: string }> {
  const page = await kv.list<NoteSummary>({ prefix: "note_", ...options });
  return {
    notes: page.keys.flatMap((key) => (key.metadata ? [key.metadata] : [])),
    nextCursor: page.list_complete ? undefined : page.cursor,
  };
}

/** Deletes one note and returns it, or returns null if there was nothing to delete. */
export async function deleteNote(kv: KVNamespace, id: string): Promise<Note | null> {
  const note = await getNote(kv, id);
  if (note) await kv.delete(id);
  return note;
}
