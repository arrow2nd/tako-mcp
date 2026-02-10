import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OctopusClient } from "../client.js";

export function registerRateTools(server: McpServer, client: OctopusClient) {
	server.tool(
		"get_electricity_rates",
		"Get electricity unit rates for a product/tariff. Supports Agile's half-hourly pricing. No authentication required.",
		{
			product_code: z.string().describe("The product code"),
			tariff_code: z
				.string()
				.describe("The tariff code, e.g. E-1R-AGILE-FLEX-22-11-25-C"),
			rate_type: z
				.enum(["standard", "day", "night"])
				.optional()
				.describe("Rate type (default: standard)"),
			period_from: z.string().optional().describe("Start datetime (ISO 8601)"),
			period_to: z.string().optional().describe("End datetime (ISO 8601)"),
		},
		async (args) => {
			const data = await client.getElectricityRates(
				args.product_code,
				args.tariff_code,
				args.rate_type ?? "standard",
				{
					period_from: args.period_from,
					period_to: args.period_to,
				},
			);

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);

	server.tool(
		"get_gas_rates",
		"Get gas unit rates for a product/tariff. No authentication required.",
		{
			product_code: z.string().describe("The product code"),
			tariff_code: z
				.string()
				.describe("The tariff code, e.g. G-1R-VAR-17-01-11-D"),
			period_from: z.string().optional().describe("Start datetime (ISO 8601)"),
			period_to: z.string().optional().describe("End datetime (ISO 8601)"),
		},
		async (args) => {
			const data = await client.getGasRates(
				args.product_code,
				args.tariff_code,
				{
					period_from: args.period_from,
					period_to: args.period_to,
				},
			);

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);

	server.tool(
		"get_standing_charges",
		"Get standing charges (daily fixed charges) for a product/tariff. No authentication required.",
		{
			product_code: z.string().describe("The product code"),
			tariff_code: z.string().describe("The tariff code"),
			fuel: z.enum(["electricity", "gas"]).describe("Fuel type"),
			period_from: z.string().optional().describe("Start datetime (ISO 8601)"),
			period_to: z.string().optional().describe("End datetime (ISO 8601)"),
		},
		async (args) => {
			const data = await client.getStandingCharges(
				args.product_code,
				args.tariff_code,
				args.fuel,
				{
					period_from: args.period_from,
					period_to: args.period_to,
				},
			);

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);
}
