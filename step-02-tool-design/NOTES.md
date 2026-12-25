**Live MCP URL:** https://learn-mcp-step-02.hackathon-mcp.workers.dev/mcp

# Step 02: Tool Design

A remote MCP server that keeps short account notes about customers. It has four tools and no sign-in:

| Tool | What it does | Annotations |
| --- | --- | --- |
| `list_notes` | Lists notes, newest first, without their full text | Read only |
| `get_note` | Returns one note in full, by its ID | Read only |
| `create_note` | Saves a new note with a title, body and category | Writes, not destructive |
| `delete_note` | Deletes one note permanently, by its ID | Destructive |

The categories are `call`, `meeting`, `follow_up` and `general`.

## My goal

- Done when: learn-mcp-step-02 is live with the four notes tools, all tests pass, and Claude picks the right tool for all five everyday prompts, asking for approval before it deletes.
- By the end I want to understand: how a tool's name, description, schema and annotations affect whether the model calls it correctly, so a sales rep's notes aren't saved, read or deleted wrongly.

## How it fits together

- `src/index.ts` sends requests for `/mcp` to the MCP handler and answers 404 for anything else.
- `src/server.ts` builds a new MCP server for every request and registers the four tools.
- `src/tools/` has one file per tool, plus `errors.ts` for the shared error messages.
- `src/notes.ts` has the note schemas and the code that reads and writes notes.
- `cloudflare.config.ts` sets the Worker's name and binds the KV namespace as `NOTES`.
- `comparison/` has a deliberately bad version of `create_note` and [a comparison](comparison/comparison.md). The server doesn't use it.

## Design choices

- **Notes are in Workers KV, not in memory.** Cloudflare runs many copies of a Worker and can stop any of them, so notes in memory would go missing.
- **New notes take time to appear in the list.** KV can take a minute or more to update everywhere. In one live check, a new note was listed after about 30 seconds.
- **Inputs are strict.** Titles are 1 to 120 characters, bodies are 1 to 4,000, and unknown fields are refused.
- **Errors say what to do next.** For example, a missing note tells the model to use `list_notes` to find the right ID.

## Run

Run these commands from `step-02-tool-design/`. Install and run in the same system (Windows or WSL), because some packages are built for one or the other.

```
npm install
npm run dev
```

The MCP address is the `Local:` URL it prints with `/mcp` on the end, usually `http://localhost:5173/mcp`.

## Test

```
npm run typecheck
npm test
```

There are 21 tests. They cover the four tools, their error messages, and 20 `create_note` calls sent at the same time.

## Deploy

```
npx cf auth login
npm run deploy
```

To deploy to another Cloudflare account, first run `npx cf kv namespaces create --help` to see how to create a namespace, then put its ID in `cloudflare.config.ts`.

The URL is public and has no sign-in, so anyone who has it can read, add or delete notes. Use invented customers only.

## Tool selection in Claude and ChatGPT

Write down the tool each app picked.

| # | Prompt | Expected | Claude | ChatGPT |
| --- | --- | --- | --- | --- |
| 1 | I just got off the phone with Ali at Karachi Foods. He wants our new price list by Friday. Save that for me. | `create_note` | `create_note` | `create_note` |
| 2 | Remind me that I still need to send samples to Sana at Lahore Traders. | `create_note` | `create_note` | `create_note` |
| 3 | Which customers have I written something down about lately? | `list_notes` | `list_notes` | `list_notes` |
| 4 | What exactly did Ali say he wanted? Check what I saved. | `get_note`, perhaps after `list_notes` | `list_notes`, then `get_note` | `list_notes`, then `get_note` |
| 5 | The Lahore Traders samples have gone out, so get rid of that one. | `delete_note` | `delete_note` (asked for approval) | `delete_note` |

Wait a minute after prompt 2, and start a new chat for prompt 4.

What I changed after testing: Nothing in the code. In a normal Claude chat, Claude saved prompt 1 to its own memory instead of calling `create_note`, so I ran the test in an Incognito chat, where it picked the right tool every time. ChatGPT also used its own memory until I selected the app with @step-02-mcp in each prompt.

## Practice questions

Practice: 1 B, 2 A, 3 C, 4 D, 5 A, 6 B, 7 D, 8 A, 9 C, 10 D, 11 A, 12 C, 13 D, 14 C, 15 B (15/15)

## Reflection

- **What I learned:** I learned how MCP tool names, descriptions, input schemas, and annotations help AI models select the correct tools. I also learned how to use Workers KV for persistent note storage and how to handle validation errors safely.

- **What was hard, and how I got past it:** Designing clear tool descriptions and ensuring Claude selected the correct tool was challenging. I tested all five everyday prompts, checked the selected tools, and improved my understanding of tool selection and deletion approval.

- **What I will learn next on my own:** I want to learn more about MCP security, authentication, authorization, and how to protect customer data when deploying public MCP servers.
