import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OctopusClient } from "../client.js";
import { formatConsumption } from "../format.js";

export function registerConsumptionTools(
	server: McpServer,
	client: OctopusClient,
) {
	server.registerTool(
		"get_electricity_consumption",
		{
			description:
				"Get half-hourly electricity consumption data with cost estimates. Returns 30-minute interval readings for the specified period.",
			inputSchema: {
				period_from: z
					.string()
					.describe(
						"Start datetime in ISO 8601 format, e.g. 2024-01-01T00:00:00+09:00",
					),
				period_to: z
					.string()
					.describe(
						"End datetime in ISO 8601 format, e.g. 2024-02-01T00:00:00+09:00",
					),
			},
		},
		async (args) => {
			const data = await client.getElectricityConsumption(
				args.period_from,
				args.period_to,
			);

			return {
				content: [{ type: "text" as const, text: formatConsumption(data) }],
			};
		},
	);
}
