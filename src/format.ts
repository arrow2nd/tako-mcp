import type { Account, HalfHourlyReading, PostalArea } from "./types.js";

/** プライバシー保護済みのアカウント情報 */
type SanitizedAccount = {
	number: string;
	status: string;
	balance: number;
	properties: {
		id: string;
		electricitySupplyPoints: Account["properties"][number]["electricitySupplyPoints"];
	}[];
};

export function formatAccount(account: SanitizedAccount): string {
	const lines: string[] = [
		"account:",
		`  number: "${account.number}"`,
		`  status: ${account.status}`,
		`  balance: ${account.balance}`,
		"  properties:",
	];

	for (const prop of account.properties) {
		lines.push(`    - id: "${prop.id}"`, "      supplyPoints:");

		for (const sp of prop.electricitySupplyPoints) {
			lines.push(
				`        - spin: "${sp.spin}"`,
				`          status: ${sp.status}`,
			);

			const serials = sp.meters.map((m) => m.serialNumber);
			if (serials.length > 0) {
				lines.push(`          meters: [${serials.join(", ")}]`);
			}

			if (sp.agreements.length > 0) {
				lines.push("          agreements:");
				for (const a of sp.agreements) {
					lines.push(`            - from: "${a.validFrom}"`);
					lines.push(
						`              to: ${a.validTo ? `"${a.validTo}"` : "null"}`,
					);
					lines.push(`              plan: ${a.product?.displayName ?? "null"}`);
					if (a.product?.standingChargePricePerDay) {
						lines.push(
							`              dailyCharge: ${a.product.standingChargePricePerDay}`,
						);
					}
				}
			}
		}
	}

	return lines.join("\n");
}

export function formatConsumption(readings: HalfHourlyReading[]): string {
	const lines: string[] = ["readings:"];

	for (const r of readings) {
		lines.push(`  - start: "${r.startAt}"`, `    kWh: ${r.value}`);
		if (r.costEstimate) {
			lines.push(`    cost: ${r.costEstimate}`);
		}
		if (r.consumptionRateBand) {
			lines.push(`    band: ${r.consumptionRateBand}`);
		}
	}

	return lines.join("\n");
}

export function formatPostalAreas(areas: PostalArea[]): string {
	const lines: string[] = ["areas:"];

	for (const a of areas) {
		lines.push(
			`  - postcode: "${a.postcode}"`,
			`    prefecture: ${a.prefecture}`,
			`    city: ${a.city}`,
			`    area: ${a.area}`,
		);
	}

	return lines.join("\n");
}
