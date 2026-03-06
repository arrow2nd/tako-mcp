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
		"# アカウント情報",
		"",
		`- **アカウント番号**: ${account.number}`,
		`- **ステータス**: ${account.status}`,
		`- **残高**: ${account.balance} 円`,
	];

	for (const prop of account.properties) {
		lines.push("", `## 物件: ${prop.id}`);

		for (const sp of prop.electricitySupplyPoints) {
			const meters = sp.meters.map((m) => m.serialNumber).join(", ");
			lines.push(
				"",
				`### 供給ポイント: ${sp.spin}`,
				"",
				`- **ステータス**: ${sp.status}`,
				`- **メーター**: ${meters || "なし"}`,
			);

			if (sp.agreements.length > 0) {
				lines.push(
					"",
					"#### 契約一覧",
					"",
					"| ID | 開始日 | 終了日 | プラン | 基本料金(/日) |",
					"|----|--------|--------|--------|----------------|",
				);

				for (const a of sp.agreements) {
					const validTo = a.validTo ?? "-";
					const plan = a.product?.displayName ?? "-";
					const charge = a.product?.standingChargePricePerDay
						? `¥${a.product.standingChargePricePerDay}`
						: "-";
					lines.push(
						`| ${a.id} | ${a.validFrom} | ${validTo} | ${plan} | ${charge} |`,
					);
				}
			}
		}
	}

	return lines.join("\n");
}

export function formatConsumption(readings: HalfHourlyReading[]): string {
	const lines: string[] = [
		"# 電力消費データ",
		"",
		"| 開始 | 終了 | 消費量 (kWh) | 推定コスト | ステップ | 料金帯 |",
		"|------|------|-------------|-----------|---------|--------|",
	];

	for (const r of readings) {
		const cost = r.costEstimate ? `¥${r.costEstimate}` : "-";
		const step = r.consumptionStep?.toString() ?? "-";
		const band = r.consumptionRateBand ?? "-";
		lines.push(
			`| ${r.startAt} | ${r.endAt} | ${r.value} | ${cost} | ${step} | ${band} |`,
		);
	}

	return lines.join("\n");
}

export function formatPostalAreas(areas: PostalArea[]): string {
	const lines: string[] = [
		"# 郵便番号検索結果",
		"",
		"| 郵便番号 | 都道府県 | 市区町村 | 地域 |",
		"|----------|----------|----------|------|",
	];

	for (const a of areas) {
		lines.push(`| ${a.postcode} | ${a.prefecture} | ${a.city} | ${a.area} |`);
	}

	return lines.join("\n");
}
