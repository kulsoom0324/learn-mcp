import type { CallToolResult } from "@modelcontextprotocol/server";

/** An error the model can read and act on. Say what went wrong, then what to do next. */
export function toolError(text: string): CallToolResult {
  return { isError: true, content: [{ type: "text", text }] };
}

export function noteNotFound(id: string): CallToolResult {
  return toolError(
    `No note has the ID ${id}. It may have been deleted, or, if it was created in the last minute, not be ` +
      "available everywhere yet. Use list_notes to find the right ID.",
  );
}

/**
 * Runs a tool's work and turns a storage failure into advice for the model. The real
 * error goes to the Worker's log only, because it can hold details a user shouldn't see.
 */
export async function withStorageErrors(
  advice: string,
  run: () => Promise<CallToolResult>,
): Promise<CallToolResult> {
  try {
    return await run();
  } catch (error) {
    console.error("Notes storage failed", error);
    return toolError(`The notes storage did not respond as expected. ${advice}`);
  }
}
