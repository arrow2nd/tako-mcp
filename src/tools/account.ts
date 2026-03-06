import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OctopusClient } from "../client.js";
import { formatAccount } from "../format.js";

export function registerAccountTools(server: McpServer, client: OctopusClient) {
	server.registerTool(
		"get_account_info",
		{
			description:
				"Get account information including contract status, electricity supply points, active agreements, product details and standing charges. Address is excluded for privacy.",
		},
		async () => {
			const account = await client.getAccount();

			// プライバシー保護: 住所情報を除外
			const sanitized = {
				number: account.number,
				status: account.status,
				balance: account.balance,
				properties: account.properties.map((p) => ({
					id: p.id,
					electricitySupplyPoints: p.electricitySupplyPoints,
				})),
			};

			return {
				content: [{ type: "text" as const, text: formatAccount(sanitized) }],
			};
		},
	);
}
