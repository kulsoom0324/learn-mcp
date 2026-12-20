https://learn-mcp-step-01.hackathon-mcp.workers.dev/mcp

# Step 01: Hello World

A small remote MCP server on Cloudflare Workers with two tools and no sign-in:
`greet` (takes a `name`) and `get_time` (takes an optional IANA `timezone`, UTC by default).

## How it fits together

- `src/index.ts` passes requests to the MCP handler, which serves `/mcp`.
- `src/server.ts` builds a new MCP server for every request.
- `src/tools/` has one file per tool.

## Run locally

From `step-01-hello-world/` (install and run in the same system, Windows or WSL):

```
npm ci
npm run dev
```

Then use `http://localhost:5173/mcp`.

## Test

```
npm run typecheck
npm test
npx @modelcontextprotocol/inspector
```

In the Inspector, choose Streamable HTTP and enter the local `/mcp` URL.

## Deploy

```
npx cf auth login
npx cf deploy
```

The server is public and has no sign-in.

## Connected clients

- Claude: added as a custom connector (`claude.png`).
- Extra evidence: `inspector-live.png` shows the MCP Inspector calling `get_time`.
- ChatGPT: not connected, because I'm on the Free plan and custom MCP servers need a paid plan.

Practice: ___

## Reflection

- What I learned: ___
- What was hard and how I got past it: ___
- What I'll learn next on my own: ___
