import { expect, it } from "vitest";
import { callTool } from "./call-tool";

it("answers 20 concurrent create_note calls, each with its own note", async () => {
  const titles = Array.from({ length: 20 }, (_, i) => `Customer-${String(i + 1).padStart(2, "0")}`);

  // Send all 20 at once, so the requests overlap inside one isolate. State shared
  // between requests could mix up the replies.
  const replies = await Promise.all(
    titles.map((title, i) => callTool("create_note", { title, body: `About ${title}` }, i + 1)),
  );

  replies.forEach((reply, i) => {
    expect(titles.filter((title) => reply.text.includes(title))).toEqual([titles[i]]);
    expect(reply.structured?.title).toBe(titles[i]);
  });
  // The first request loads the Worker, which can be slow from a OneDrive folder.
}, 30_000);
