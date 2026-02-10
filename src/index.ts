import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { OctopusClient } from "./client.js";
import { createMcpServer } from "./server.js";

const email = process.env.OCTOPUS_EMAIL;
const password = process.env.OCTOPUS_PASSWORD;
const accountNumber = process.env.OCTOPUS_ACCOUNT_NUMBER;

if (!email || !password || !accountNumber) {
	console.error(
		"Missing required environment variables: OCTOPUS_EMAIL, OCTOPUS_PASSWORD, OCTOPUS_ACCOUNT_NUMBER",
	);
	process.exit(1);
}

const client = new OctopusClient(email, password, accountNumber);
const mcpServer = createMcpServer(client);

if (process.argv.includes("--http")) {
	const { StreamableHTTPTransport } = await import("@hono/mcp");
	const { serve } = await import("@hono/node-server");
	const { Hono } = await import("hono");

	// PORT 未指定時は OS が空きポートを自動割り当て
	const port = process.env.PORT ? Number(process.env.PORT) : 0;

	const transport = new StreamableHTTPTransport();
	await mcpServer.connect(transport);

	const app = new Hono();
	app.all("/mcp", (c) => transport.handleRequest(c));
	app.get("/health", (c) => c.json({ status: "ok" }));

	serve({ fetch: app.fetch, port }, (info) => {
		console.error(`tako-mcp server running on http://localhost:${info.port}`);
		console.error(`MCP endpoint: http://localhost:${info.port}/mcp`);
	});
} else {
	const transport = new StdioServerTransport();
	await mcpServer.connect(transport);
}
