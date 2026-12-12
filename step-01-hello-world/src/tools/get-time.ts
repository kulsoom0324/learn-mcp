import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const GetTimeInput = z.object({
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .optional()
    .describe(
      "An IANA time zone name such as \"Asia/Karachi\", \"Europe/London\" or \"America/New_York\". " +
        "Leave it out for UTC.",
    ),
});

const GetTimeOutput = z.object({
  timezone: z.string().describe("The IANA time zone the time is shown in."),
  localTime: z.string().describe("The current date and time in that time zone, in words."),
  iso: z.string().describe("The same moment as an ISO 8601 timestamp in UTC."),
});

export function registerGetTime(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Returns the current date and time, in UTC or in a given IANA time zone. Use it when the user " +
        "asks what time or date it is, anywhere. For a city, pass its IANA zone (Karachi or Lahore → " +
        "\"Asia/Karachi\", London → \"Europe/London\").",
      inputSchema: GetTimeInput,
      outputSchema: GetTimeOutput,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ timezone = "UTC" }) => {
      let formatter: Intl.DateTimeFormat;
      try {
        formatter = new Intl.DateTimeFormat("en-GB", {
          timeZone: timezone,
          dateStyle: "full",
          timeStyle: "long",
        });
      } catch {
        // Intl throws a RangeError for an unknown zone. Return a recoverable error the
        // model can fix by retrying with a valid name, instead of failing the request.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${timezone}" is not a valid IANA time zone. Use a name like "Asia/Karachi" or "Europe/London", or leave timezone out for UTC.`,
            },
          ],
        };
      }

      const now = new Date();
      const result = {
        timezone: formatter.resolvedOptions().timeZone,
        localTime: formatter.format(now),
        iso: now.toISOString(),
      };
      return {
        content: [{ type: "text", text: `It is ${result.localTime} (${result.timezone}).` }],
        structuredContent: result,
      };
    },
  );
}
