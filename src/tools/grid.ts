import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OctopusClient } from "../client.js";

export function registerGridTools(server: McpServer, client: OctopusClient) {
	server.tool(
		"get_grid_supply_point",
		"Look up Grid Supply Point (GSP) information by postcode. Useful for determining the regional electricity distribution zone. No authentication required.",
		{
			postcode: z.string().describe("UK postcode, e.g. SW1A 1AA"),
		},
		async (args) => {
			const data = await client.getGridSupplyPoint(args.postcode);

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);
}
