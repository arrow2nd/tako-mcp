import { StreamableHTTPTransport } from "@hono/mcp";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { OctopusClient } from "./client.js";
import { createMcpServer } from "./server.js";

const apiKey = process.env.OCTOPUS_API_KEY;
const accountNumber = process.env.OCTOPUS_ACCOUNT_NUMBER;

if (!apiKey || !accountNumber) {
	console.error(
		"Missing required environment variables: OCTOPUS_API_KEY, OCTOPUS_ACCOUNT_NUMBER",
	);
	process.exit(1);
}

const port = Number(process.env.PORT) || 3000;

const client = new OctopusClient(apiKey, accountNumber);
const mcpServer = createMcpServer(client);

const transport = new StreamableHTTPTransport();
await mcpServer.connect(transport);

const app = new Hono();

app.all("/mcp", (c) => transport.handleRequest(c));

app.get("/health", (c) => c.json({ status: "ok" }));

serve({ fetch: app.fetch, port }, () => {
	console.error(`tako-mcp server running on http://localhost:${port}`);
	console.error(`MCP endpoint: http://localhost:${port}/mcp`);
});
