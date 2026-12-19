import { reset } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callTool, listTools } from "./call-tool";

const MISSING_ID = "note_000000000000000";

async function create(title: string, extra: Record<string, unknown> = {}): Promise<string> {
  const reply = await callTool("create_note", { title, body: `Body of ${title}`, ...extra });
  return reply.text.match(/note_[a-z0-9]{15}/)![0];
}

describe("notes tools", { timeout: 30_000 }, () => {
  beforeEach(() => reset());
  afterEach(() => vi.restoreAllMocks());

  it("creates a note and reads it back", async () => {
    const id = await create("Ali at Karachi Foods", { body: "Wants a price list on Friday", category: "call" });
    const { text } = await callTool("get_note", { id });
    expect(text).toContain("Ali at Karachi Foods");
    expect(text).toContain("Wants a price list on Friday");
    expect(text).toContain("Category: call");
  });

  it("lists summaries newest first, one page at a time", async () => {
    for (const title of ["First", "Second", "Third"]) {
      await create(title);
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    const page1 = await callTool("list_notes", { limit: 2 });
    expect(page1.text).toMatch(/Third[\s\S]*Second/);
    expect(page1.text).not.toContain("First");
    expect(page1.text).not.toContain("Body of");

    const cursor = page1.text.match(/Next cursor: (\S+)/)![1];
    const page2 = await callTool("list_notes", { limit: 2, cursor });
    expect(page2.text).toContain("First");
    expect(page2.text).not.toContain("Next cursor");
  });

  it("returns structured content that matches the text", async () => {
    const created = await callTool("create_note", { title: "Sana", body: "Call back", category: "follow_up" });
    const summary = created.structured!;
    expect(summary).toMatchObject({ title: "Sana", category: "follow_up" });
    expect(summary).not.toHaveProperty("body");

    const id = summary.id as string;
    expect(created.text).toContain(id);
    expect((await callTool("get_note", { id })).structured).toEqual({ ...summary, body: "Call back" });
    expect((await callTool("list_notes", {})).structured).toEqual({ notes: [summary] });
    expect((await callTool("delete_note", { id })).structured).toEqual({ deletedId: id, title: "Sana" });
  });

  it("gives every tool an output schema and honest annotations", async () => {
    const tools = await listTools();
    expect(tools.every((tool) => tool.outputSchema)).toBe(true);
    const hints = tools.map((t) => [t.name, t.annotations?.readOnlyHint, t.annotations?.destructiveHint]);
    expect(hints.sort()).toEqual([
      ["create_note", false, false],
      ["delete_note", false, true],
      ["get_note", true, false],
      ["list_notes", true, false],
    ]);
  });

  it("says so when there are no notes", async () => {
    expect((await callTool("list_notes", {})).text).toBe("No notes found.");
  });

  it("deletes only the note it is given", async () => {
    const keep = await create("Keep me");
    const remove = await create("Remove me");
    expect((await callTool("delete_note", { id: remove })).text).toContain("Remove me");
    expect((await callTool("get_note", { id: remove })).isError).toBe(true);
    expect((await callTool("get_note", { id: keep })).isError).toBe(false);
  });

  it.each(["get_note", "delete_note"])("%s reports a missing note as an error", async (tool) => {
    const reply = await callTool(tool, { id: MISSING_ID });
    expect(reply.isError).toBe(true);
    expect(reply.text).toContain("Use list_notes");
  });

  it("points to list_notes when given a title instead of an ID", async () => {
    const reply = await callTool("get_note", { id: "Ali at Karachi Foods" });
    expect(reply.isError).toBe(true);
    expect(reply.text).toContain("Use list_notes");
  });

  it("does not claim there are no notes when the cursor is bad", async () => {
    await create("Still here");
    const reply = await callTool("list_notes", { cursor: "garbage" });
    expect(reply.text).not.toContain("No notes found");
    expect(reply.text).toContain("without a cursor");
  });

  it.each([
    ["list_notes", "list", {}, "Try again"],
    ["get_note", "get", { id: MISSING_ID }, "Try again"],
    ["create_note", "put", { title: "t", body: "b" }, "may not have been saved"],
    ["delete_note", "get", { id: MISSING_ID }, "may not have been deleted"],
  ] as const)("%s hides storage details when KV fails", async (tool, method, args, advice) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(env.NOTES, method).mockRejectedValue(new Error("KV secret detail") as never);
    const reply = await callTool(tool, args);
    expect(reply.isError).toBe(true);
    expect(reply.text).toContain(advice);
    expect(reply.text).not.toContain("secret detail");
  });

  it.each([
    ["create_note", { body: "No title" }],
    ["create_note", { title: "   ", body: "Blank title" }],
    ["create_note", { title: "x".repeat(121), body: "Long title" }],
    ["create_note", { title: "Bad category", body: "b", category: "urgent" }],
    ["create_note", { title: "Misspelled field", body: "b", catagory: "call" }],
    ["list_notes", { limit: 500 }],
  ])("%s refuses invalid input %#", async (tool, args) => {
    expect((await callTool(tool, args)).isError).toBe(true);
  });
});
