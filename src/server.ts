import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OctopusClient } from "./client.js";
import { registerAccountTools } from "./tools/account.js";
import { registerConsumptionTools } from "./tools/consumption.js";
import { registerGridTools } from "./tools/grid.js";
import { registerProductTools } from "./tools/products.js";
import { registerRateTools } from "./tools/rates.js";

export function createMcpServer(client: OctopusClient): McpServer {
	const server = new McpServer({
		name: "tako-mcp",
		version: "0.1.0",
	});

	registerAccountTools(server, client);
	registerConsumptionTools(server, client);
	registerProductTools(server, client);
	registerRateTools(server, client);
	registerGridTools(server, client);

	return server;
}
