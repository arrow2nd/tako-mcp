import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OctopusClient } from "../client.js";
import { formatPostalAreas } from "../format.js";

export function registerAreaTools(server: McpServer, client: OctopusClient) {
	server.registerTool(
		"get_postal_areas",
		{
			description:
				"Look up area information by Japanese postcode. Returns prefecture, city, and area. No authentication required.",
			inputSchema: {
				postcode: z.string().describe("Japanese postcode, e.g. 916-0045"),
			},
		},
		async (args) => {
			const data = await client.getPostalAreas(args.postcode);

			return {
				content: [{ type: "text" as const, text: formatPostalAreas(data) }],
			};
		},
	);
}
