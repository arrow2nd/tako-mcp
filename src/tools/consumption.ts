import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OctopusClient } from "../client.js";

const consumptionParams = {
	period_from: z
		.string()
		.describe(
			"Start datetime in ISO 8601 format (UTC), e.g. 2024-01-01T00:00Z",
		),
	period_to: z
		.string()
		.describe("End datetime in ISO 8601 format (UTC), e.g. 2024-02-01T00:00Z"),
	group_by: z
		.enum(["day", "week", "month", "quarter"])
		.optional()
		.describe("Group consumption data by time period"),
};

export function registerConsumptionTools(
	server: McpServer,
	client: OctopusClient,
) {
	server.tool(
		"get_electricity_consumption",
		"Get electricity consumption data for the account. MPAN and serial number are resolved automatically.",
		consumptionParams,
		async (args) => {
			const data = await client.getElectricityConsumption({
				period_from: args.period_from,
				period_to: args.period_to,
				group_by: args.group_by,
			});

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);

	server.tool(
		"get_gas_consumption",
		"Get gas consumption data for the account. MPRN and serial number are resolved automatically.",
		consumptionParams,
		async (args) => {
			const data = await client.getGasConsumption({
				period_from: args.period_from,
				period_to: args.period_to,
				group_by: args.group_by,
			});

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);
}
