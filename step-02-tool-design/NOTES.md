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

- Done when: _to write_
- By the end I want to understand: _to write_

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
| 1 | I just got off the phone with Ali at Karachi Foods. He wants our new price list by Friday. Save that for me. | `create_note` | _to fill in_ | _to fill in_ |
| 2 | Remind me that I still need to send samples to Sana at Lahore Traders. | `create_note` | _to fill in_ | _to fill in_ |
| 3 | Which customers have I written something down about lately? | `list_notes` | _to fill in_ | _to fill in_ |
| 4 | What exactly did Ali say he wanted? Check what I saved. | `get_note`, perhaps after `list_notes` | _to fill in_ | _to fill in_ |
| 5 | The Lahore Traders samples have gone out, so get rid of that one. | `delete_note` | _to fill in_ | _to fill in_ |

Wait a minute after prompt 2, and start a new chat for prompt 4.

What I changed after testing: _to write, or "nothing"_

## Practice questions

Practice: _my answers_

## Reflection

- What I learned: _to write_
- What was hard, and how I got past it: _to write_
- What I will learn next on my own: _to write_
