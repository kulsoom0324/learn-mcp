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

Practice: Built and tested a local MCP server using TypeScript and Cloudflare Workers. Implemented and tested the greet and get_time tools using MCP Inspector CLI. Verified tool discovery, input schemas, structured responses, and invalid timezone error handling. Connected the server to Claude as a custom connector.
## Reflection

-    What I learned: 
Ans: Created and tested a local MCP server using TypeScript and Cloudflare Workers.

     Implemented two MCP tools: greet and get_time.

     Tested both tools using MCP Inspector over Streamable HTTP.

     Successfully verified tool discovery, input validation, structured output and error handling.

     Added the MCP server to Claude as a custom connector.

     Captured claude.png as evidence of the Claude connector setup.

-    What was hard and how I got past it:
Ans: Initially, I faced a platform-specific workerd installation issue because the Linux binary was installed instead of the Windows version. I resolved it by approving the workerd installation script and running npm ci again. I also learned that opening the /mcp endpoint directly in a browser can return "Method not allowed" because MCP requests require the correct HTTP method. I successfully tested the server through MCP Inspector CLI.

-    What I'll learn next on my own:
Ans: I will learn how to test MCP servers with concurrent requests, improve error handling, understand MCP resources and prompts, and explore deploying MCP servers to Cloudflare Workers. I will also explore connecting MCP servers to different AI applications.

##Practice questions##
1. A developer builds a remote MCP server on Cloudflare Workers with createMcpHandler. The handler is created once at module level, as it should be. To save time, they also create one McpServer at module level and register the tools there, instead of building a fresh server inside the handler's factory for each request. Under load tests with many concurrent users, some responses contain another user's greeting. What is the cause? Choose one.

A. The Worker's free plan limits concurrent requests, so the runtime batches several users' calls into one reply

B. Objects at module level live as long as the isolate, so concurrent requests share the server and its request state

C. Streamable HTTP reuses one connection for all clients and matches replies by request ID, which can collide

D. The tools were registered without an output schema, so the client cannot tell which response belongs to which call

Answer: B

2. A team wants its sales assistant to work in claude.ai on the web, in Claude Desktop and in ChatGPT, for every employee of a client company, with nothing installed on their laptops. Which design fits? Choose one.

A. A local MCPB bundle pushed to every laptop by IT through device management, so nobody installs it by hand

B. A remote server on the legacy HTTP+SSE transport, so older Claude Desktop builds connect without changes

C. A remote server that ChatGPT reaches by URL, with an MCPB bundle for Claude Desktop and claude.ai users

D. A remote server reached over Streamable HTTP at an HTTPS /mcp URL, added once as a connector in each AI app

Answer: D

3. A developer has just deployed a new MCP server, and Claude can't use its tools. They don't yet know whether the fault is in the server or in the connector setup. What should they do first? Choose one.

A. Call the deployed /mcp URL with the MCP Inspector, list the tools and call one, to test the server on its own

B. Remove the connector from Claude and add it again, because a fresh connection usually clears a failed setup

C. Rewrite the tool descriptions so that Claude is more likely to call them when the user asks for something

D. Redeploy the Worker with a newer compatibility date, so the runtime picks up the latest MCP support

Answer: A

4. A tutorial shows an MCP client that sends initialize, stores an Mcp-Session-Id header and reuses it on every call. A developer is building a server to the 2026-07-28 specification. What should the server do about sessions? Choose one.

A. Store each session ID in Workers KV, so that any copy of the Worker can look up the client's capabilities

B. Keep a map of session IDs in module scope, and clear entries that have not been used for an hour

C. Keep no session: each request carries its protocol version and client capabilities, and any copy can answer it

D. Pin each session to one Durable Object, so every request from that client reaches the same instance

Answer: C

5. A server has two tools, greet and get_time. When users ask "what time is it in Lahore?", the model often calls greet. Both tools work when called directly. Which change most directly fixes the choice? Choose one.

A. Rewrite each tool's description to say plainly what it does and when to use it, and name get_time's timezone input

B. Add a server instruction listing example questions for each tool, and leave both tool descriptions unchanged

C. Set readOnlyHint on get_time only, so that the model prefers it for any question that just reads information

D. Add a category field to each tool's output schema, so that the model learns which tool answers time questions

Answer: A

6. A learner asks Claude Code to scaffold a Worker. The first deploy fails with an error saying the compatibilityDate is in the future. The learner works in Karachi, and it is 2 a.m. local time. What went wrong? Choose one.

A. cf rejects every date that is less than seven days old, so the date must be set to last week

B. Compatibility dates must match the date in the account's region, which Cloudflare sets when the account is created

C. The date was set from the local calendar, which is ahead of UTC, so set compatibilityDate to today's date in UTC

D. The date must be the release date of the installed cf version, which the project's lockfile pins

Answer: C

7. A developer gives Claude Code a large first task in an unfamiliar repository: "build the MCP server and deploy it". Which way of working best limits the damage a wrong assumption could do? Choose one.

A. Run it in auto mode inside a sandboxed container, then review the full diff and the deploy log once it finishes

B. Ask for a plan first, read it against the step's requirements, and approve edits before they are made

C. Let it edit and test freely, but require approval for the final cf deploy command only

D. Split it into small prompts run one after another, and accept each result as soon as its tests pass

Answer: B

8. A learner opens the Code tab in Claude Desktop to build step 1. They want Claude to edit the files in their local fork and run cf dev on their own machine. What should they choose before sending the first message? Choose one.

A. A Cloud environment, then pick their fork as the repository the session works on

B. An SSH environment that points at the Cloudflare account which will host the Worker

C. Nothing, because every Code tab session works on whichever folder was opened last

D. The Local environment, then the fork's folder through the project folder control

Answer: D

9. A student must prove that their stateless server never mixes users' data. Which test gives the strongest evidence? Choose one.

A. Calling greet once in Claude and once in ChatGPT, and checking that each reply looks correct

B. Sending 20 concurrent tools/call requests with different names, and checking each reply has its own name

C. Running the tests against cf dev with one test user, and checking every tool returns the right shape

D. Turning on Workers logs, and confirming that each request in the traces carries a different request ID

Answer: B

10. A client asks why its MCP server should run on Cloudflare Workers rather than on one always-on virtual machine. The server will get a few calls a day at first and may grow fast. Which reason best fits this client? Choose one.

A. Workers come with OAuth for MCP built in, so the client gets sign-in without writing any auth code

B. Workers keep each user's recent data in memory between calls, so the database gets fewer reads as it grows

C. Workers start fast, scale with demand and cost almost nothing when idle, with no machine for the client to run

D. Workers give each request a reserved CPU core and memory, so response times stay flat however many calls arrive

Answer: C

11. A teammate says, "Claude is the MCP server, and our Worker is the client that calls it." Which description of the roles is right? Choose one.

A. The Worker is the host, because it holds the tools and decides which of them the model may call

B. Claude is the server, because it receives the user's message and serves the model's answer back

C. Claude Desktop is the client and claude.ai is the host, so each Claude surface plays a different role

D. Claude is the host running an MCP client, and the Worker is the server that offers the tools

Answer: D

12. A learner added their server as a custom connector in claude.ai on their laptop. They also want to call the tool from the Claude app on their phone. What do they need to do? Choose one.

A. Add the same /mcp URL again inside the mobile app, as each Claude app keeps its own separate list of connectors

B. Deploy a second copy of the Worker for phones, as a mobile app can't reach the workers.dev URL the browser uses

C. Nothing: a custom connector added once to the Claude account also works in Desktop or the mobile apps

D. Package the server as an MCPB bundle and install it on the phone, as the mobile apps can only run local servers

Answer: C

13. A client wants a tool that reads files in a folder on each employee's laptop. Their sales assistant already runs as a remote server on Cloudflare Workers. What fits the laptop-files job? Choose one.

A. A local server over stdio, perhaps packaged as an MCPB bundle, running on each laptop

B. A new tool on the Worker that takes a file path, so the model can pass in the path the employee types

C. A Durable Object for each employee that mirrors the folder, giving strongly consistent state per person

D. The same Worker over Streamable HTTP with a longer timeout, so it has time to read the larger files

Answer: A

14. The server runs locally with npm run dev, and the learner wants to see the tool list and call greet before deploying. What should they do? Choose one.

A. Point the MCP Inspector at the local /mcp URL that cf dev prints, then call greet there

B. Deploy first and add the server in Claude, as the Inspector can only connect to servers on a public HTTPS URL

C. Open the local /mcp URL in a browser tab, as a plain GET request to it returns the tools the server registered

D. Ask Claude Code whether the tools look right, as it can read the code and predict how a client would call them

Answer: D

15. Under the 2026-07-28 specification, a client wants to know whether a server supports MCP Apps before it shows a widget. How does it find out? Choose one.

A. It sends initialize once when it connects, then keeps the server's capability list for the rest of the session

B. It reads the Mcp-Session-Id header from the first response, which lists the features the server has turned on

C. It calls each tool once with a test argument, then treats any tool that returns a widget as an MCP Apps tool

D. It can ask the server with server/discover, and every request it sends carries the client's own capabilities in _meta

Answer: B


