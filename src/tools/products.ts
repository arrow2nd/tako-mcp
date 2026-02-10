import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OctopusClient } from "../client.js";

export function registerProductTools(server: McpServer, client: OctopusClient) {
	server.tool(
		"list_products",
		"List available energy products/tariffs. No authentication required.",
		{
			is_variable: z
				.boolean()
				.optional()
				.describe("Filter by variable tariffs"),
			is_green: z.boolean().optional().describe("Filter by green tariffs"),
			is_business: z
				.boolean()
				.optional()
				.describe("Filter by business tariffs"),
			available_at: z
				.string()
				.optional()
				.describe("Filter products available at this datetime (ISO 8601)"),
		},
		async (args) => {
			const data = await client.listProducts({
				is_variable: args.is_variable,
				is_green: args.is_green,
				is_business: args.is_business,
				available_at: args.available_at,
			});

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);

	server.tool(
		"get_product",
		"Get detailed information about a specific product, including regional tariff details. No authentication required.",
		{
			product_code: z
				.string()
				.describe("The product code, e.g. AGILE-FLEX-22-11-25"),
			tariffs_active_at: z
				.string()
				.optional()
				.describe("Only show tariffs active at this datetime (ISO 8601)"),
		},
		async (args) => {
			const data = await client.getProduct(
				args.product_code,
				args.tariffs_active_at,
			);

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(data, null, 2) },
				],
			};
		},
	);
}
