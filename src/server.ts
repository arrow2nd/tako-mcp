import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OctopusClient } from "./client.js";
import { registerConsumptionResources } from "./resources/consumption.js";
import { registerAccountTools } from "./tools/account.js";
import { registerAreaTools } from "./tools/area.js";
import { registerConsumptionTools } from "./tools/consumption.js";

export function createMcpServer(client: OctopusClient): McpServer {
	const server = new McpServer({
		name: "tako-mcp",
		version: "1.0.0",
	});

	registerAccountTools(server, client);
	registerConsumptionTools(server, client);
	registerAreaTools(server, client);

	registerConsumptionResources(server, client);

	return server;
}
