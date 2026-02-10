import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OctopusClient } from "../client.js";

export function registerAccountTools(server: McpServer, client: OctopusClient) {
	server.tool(
		"get_account_info",
		"Get meter information and tariff history for the account. Does not include address or personal details.",
		async () => {
			const account = await client.getAccount();

			// プライバシー保護: 住所情報を除外
			const sanitized = {
				number: account.number,
				properties: account.properties.map((p) => ({
					id: p.id,
					moved_in_at: p.moved_in_at,
					moved_out_at: p.moved_out_at,
					electricity_meter_points: p.electricity_meter_points,
					gas_meter_points: p.gas_meter_points,
				})),
			};

			return {
				content: [
					{ type: "text" as const, text: JSON.stringify(sanitized, null, 2) },
				],
			};
		},
	);
}
