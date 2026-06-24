import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OctopusClient } from "../client.js";
import { formatConsumption } from "../format.js";
import type { HalfHourlyReading } from "../types.js";

const TODAY_CONSUMPTION_URI = "octopus://consumption/today";

/** JST における今日の 0:00〜23:59:59 を ISO 8601 で返す */
function getTodayRangeJst(): { date: string; from: string; to: string } {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Tokyo",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(new Date());

	const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	const date = `${get("year")}-${get("month")}-${get("day")}`;

	return {
		date,
		from: `${date}T00:00:00+09:00`,
		to: `${date}T23:59:59+09:00`,
	};
}

function summarize(date: string, readings: HalfHourlyReading[]): string {
	let totalKwh = 0;
	let totalCost = 0;
	let hasCost = false;
	for (const r of readings) {
		totalKwh += Number(r.value);
		if (r.costEstimate !== null) {
			totalCost += Number(r.costEstimate);
			hasCost = true;
		}
	}

	const lines = [
		"summary:",
		`  date: "${date}"`,
		`  count: ${readings.length}`,
		`  totalKwh: ${totalKwh.toFixed(3)}`,
	];
	if (hasCost) {
		lines.push(`  totalCost: ${totalCost.toFixed(2)}`);
	}
	return lines.join("\n");
}

export function registerConsumptionResources(
	server: McpServer,
	client: OctopusClient,
) {
	server.registerResource(
		"today_consumption",
		TODAY_CONSUMPTION_URI,
		{
			title: "Today's electricity consumption",
			description:
				"Half-hourly electricity consumption and cost estimates for today (JST), with a daily summary.",
			mimeType: "text/yaml",
		},
		async (uri) => {
			const { date, from, to } = getTodayRangeJst();
			const readings = await client.getElectricityConsumption(from, to);

			const text = [
				summarize(date, readings),
				formatConsumption(readings),
			].join("\n");

			return {
				contents: [
					{
						uri: uri.href,
						mimeType: "text/yaml",
						text,
					},
				],
			};
		},
	);
}
