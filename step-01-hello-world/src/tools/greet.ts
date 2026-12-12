import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const GreetInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("The name of the person to greet, for example \"Ayesha\"."),
});

const GreetOutput = z.object({
  greeting: z.string().describe("The greeting text."),
});

export function registerGreet(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Greets a person by name with a short, friendly message. Use it when the user asks you to " +
        "greet or say hello to someone. Not for telling the time: use get_time for that.",
      inputSchema: GreetInput,
      outputSchema: GreetOutput,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Welcome to Stockroom. It's great to have you here.`;
      return {
        content: [{ type: "text", text: greeting }],
        structuredContent: { greeting },
      };
    },
  );
}
