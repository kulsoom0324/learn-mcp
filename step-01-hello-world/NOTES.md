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

- Claude: added as a custom connector (`claude.png` shows Claude calling `greet`).
- Extra evidence: `claude-connector.png` shows the connector settings, and `inspector-live.png` shows the MCP Inspector calling `get_time`.
- ChatGPT: not connected, because I'm on the Free plan and custom MCP servers need a paid plan.

Practice: 1 B, 2 D, 3 A, 4 C, 5 A, 6 C, 7 B, 8 D, 9 B, 10 C, 11 D, 12 C, 13 A, 14 D, 15 B (13/15, missed 14 and 15)

## Reflection

- What I learned: Created and tested a local MCP server using TypeScript and Cloudflare Workers. Implemented two MCP tools, greet and get_time, tested them with MCP Inspector over Streamable HTTP, verified tool discovery, input validation, structured output and error handling, and added the server to Claude as a custom connector.
- What was hard and how I got past it: Initially, I faced a platform-specific workerd installation issue because the Linux binary was installed instead of the Windows version. I resolved it by approving the workerd installation script and running npm ci again. I also learned that opening the /mcp endpoint directly in a browser can return "Method not allowed" because MCP requests require the correct HTTP method. I successfully tested the server through MCP Inspector CLI.
- What I'll learn next on my own: I will learn how to test MCP servers with concurrent requests, improve error handling, understand MCP resources and prompts, and explore deploying MCP servers to Cloudflare Workers. I will also explore connecting MCP servers to different AI applications.