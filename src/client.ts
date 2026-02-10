import type {
	AccountResponse,
	ConsumptionData,
	ConsumptionParams,
	GridSupplyPoint,
	PaginatedResponse,
	PeriodParams,
	Product,
	ProductDetail,
	ProductFilter,
	Rate,
	ResolvedMeterInfo,
	StandingCharge,
} from "./types.js";

const BASE_URL = "https://api.octopus.energy/v1";

export class OctopusClient {
	private apiKey: string;
	private accountNumber: string;
	private authHeader: string;
	private meterInfoCache: ResolvedMeterInfo | null = null;

	constructor(apiKey: string, accountNumber: string) {
		this.apiKey = apiKey;
		this.accountNumber = accountNumber;
		this.authHeader = `Basic ${btoa(`${this.apiKey}:`)}`;
	}

	private async fetch<T>(
		path: string,
		options?: { auth?: boolean; params?: Record<string, string> },
	): Promise<T> {
		const url = new URL(`${BASE_URL}${path}`);

		if (options?.params) {
			for (const [key, value] of Object.entries(options.params)) {
				if (value !== undefined && value !== "") {
					url.searchParams.set(key, value);
				}
			}
		}

		const headers: Record<string, string> = {};
		if (options?.auth !== false) {
			headers.Authorization = this.authHeader;
		}

		const response = await fetch(url.toString(), { headers });

		if (!response.ok) {
			throw new Error(
				`Octopus Energy API error: ${response.status} ${response.statusText}`,
			);
		}

		return response.json() as Promise<T>;
	}

	/** ページネーションを自動追従して全件取得 */
	private async fetchAllPages<T>(
		path: string,
		options?: { auth?: boolean; params?: Record<string, string> },
	): Promise<T[]> {
		const results: T[] = [];
		let url: string | null = `${BASE_URL}${path}`;

		if (options?.params) {
			const u = new URL(url);
			for (const [key, value] of Object.entries(options.params)) {
				if (value !== undefined && value !== "") {
					u.searchParams.set(key, value);
				}
			}
			url = u.toString();
		}

		while (url) {
			const headers: Record<string, string> = {};
			if (options?.auth !== false) {
				headers.Authorization = this.authHeader;
			}

			const response = await fetch(url, { headers });

			if (!response.ok) {
				throw new Error(
					`Octopus Energy API error: ${response.status} ${response.statusText}`,
				);
			}

			const data = (await response.json()) as PaginatedResponse<T>;
			results.push(...data.results);
			url = data.next;
		}

		return results;
	}

	/** アカウント情報からメーター情報を解決してキャッシュ */
	private async resolveMeterInfo(): Promise<ResolvedMeterInfo> {
		if (this.meterInfoCache) {
			return this.meterInfoCache;
		}

		const account = await this.getAccount();

		// 最新の物件（退去していないもの、またはもっとも新しいもの）を使用
		const activeProperty =
			account.properties.find((p) => !p.moved_out_at) ?? account.properties[0];

		if (!activeProperty) {
			throw new Error("No properties found on account");
		}

		const elecPoint = activeProperty.electricity_meter_points[0];
		const gasPoint = activeProperty.gas_meter_points[0];

		this.meterInfoCache = {
			electricity: elecPoint
				? {
						mpan: elecPoint.mpan,
						serialNumber: elecPoint.meters[0]?.serial_number ?? "",
					}
				: null,
			gas: gasPoint
				? {
						mprn: gasPoint.mprn,
						serialNumber: gasPoint.meters[0]?.serial_number ?? "",
					}
				: null,
		};

		return this.meterInfoCache;
	}

	async getAccount(): Promise<AccountResponse> {
		return this.fetch<AccountResponse>(`/accounts/${this.accountNumber}/`);
	}

	async getElectricityConsumption(
		params: ConsumptionParams,
	): Promise<ConsumptionData[]> {
		const meterInfo = await this.resolveMeterInfo();
		if (!meterInfo.electricity) {
			throw new Error("No electricity meter found on account");
		}

		const { mpan, serialNumber } = meterInfo.electricity;
		const queryParams: Record<string, string> = {
			period_from: params.period_from,
			period_to: params.period_to,
		};
		if (params.group_by) {
			queryParams.group_by = params.group_by;
		}
		if (params.order_by) {
			queryParams.order_by = params.order_by;
		}
		if (params.page_size) {
			queryParams.page_size = String(params.page_size);
		}

		return this.fetchAllPages<ConsumptionData>(
			`/electricity-meter-points/${mpan}/meters/${serialNumber}/consumption/`,
			{ params: queryParams },
		);
	}

	async getGasConsumption(
		params: ConsumptionParams,
	): Promise<ConsumptionData[]> {
		const meterInfo = await this.resolveMeterInfo();
		if (!meterInfo.gas) {
			throw new Error("No gas meter found on account");
		}

		const { mprn, serialNumber } = meterInfo.gas;
		const queryParams: Record<string, string> = {
			period_from: params.period_from,
			period_to: params.period_to,
		};
		if (params.group_by) {
			queryParams.group_by = params.group_by;
		}
		if (params.order_by) {
			queryParams.order_by = params.order_by;
		}
		if (params.page_size) {
			queryParams.page_size = String(params.page_size);
		}

		return this.fetchAllPages<ConsumptionData>(
			`/gas-meter-points/${mprn}/meters/${serialNumber}/consumption/`,
			{ params: queryParams },
		);
	}

	async listProducts(filter?: ProductFilter): Promise<Product[]> {
		const params: Record<string, string> = {};
		if (filter?.is_variable !== undefined) {
			params.is_variable = String(filter.is_variable);
		}
		if (filter?.is_green !== undefined) {
			params.is_green = String(filter.is_green);
		}
		if (filter?.is_business !== undefined) {
			params.is_business = String(filter.is_business);
		}
		if (filter?.available_at) {
			params.available_at = filter.available_at;
		}
		if (filter?.is_prepay !== undefined) {
			params.is_prepay = String(filter.is_prepay);
		}

		return this.fetchAllPages<Product>("/products/", {
			auth: false,
			params,
		});
	}

	async getProduct(
		productCode: string,
		tariffsActiveAt?: string,
	): Promise<ProductDetail> {
		const params: Record<string, string> = {};
		if (tariffsActiveAt) {
			params.tariffs_active_at = tariffsActiveAt;
		}

		return this.fetch<ProductDetail>(`/products/${productCode}/`, {
			auth: false,
			params,
		});
	}

	async getElectricityRates(
		productCode: string,
		tariffCode: string,
		rateType: "standard" | "day" | "night" = "standard",
		params?: PeriodParams,
	): Promise<Rate[]> {
		const rateSegment =
			rateType === "standard"
				? "standard-unit-rates"
				: `${rateType}-unit-rates`;

		const queryParams: Record<string, string> = {};
		if (params?.period_from) {
			queryParams.period_from = params.period_from;
		}
		if (params?.period_to) {
			queryParams.period_to = params.period_to;
		}
		if (params?.page_size) {
			queryParams.page_size = String(params.page_size);
		}

		return this.fetchAllPages<Rate>(
			`/products/${productCode}/electricity-tariffs/${tariffCode}/${rateSegment}/`,
			{ auth: false, params: queryParams },
		);
	}

	async getGasRates(
		productCode: string,
		tariffCode: string,
		params?: PeriodParams,
	): Promise<Rate[]> {
		const queryParams: Record<string, string> = {};
		if (params?.period_from) {
			queryParams.period_from = params.period_from;
		}
		if (params?.period_to) {
			queryParams.period_to = params.period_to;
		}
		if (params?.page_size) {
			queryParams.page_size = String(params.page_size);
		}

		return this.fetchAllPages<Rate>(
			`/products/${productCode}/gas-tariffs/${tariffCode}/standard-unit-rates/`,
			{ auth: false, params: queryParams },
		);
	}

	async getStandingCharges(
		productCode: string,
		tariffCode: string,
		fuel: "electricity" | "gas",
		params?: PeriodParams,
	): Promise<StandingCharge[]> {
		const fuelSegment =
			fuel === "electricity" ? "electricity-tariffs" : "gas-tariffs";

		const queryParams: Record<string, string> = {};
		if (params?.period_from) {
			queryParams.period_from = params.period_from;
		}
		if (params?.period_to) {
			queryParams.period_to = params.period_to;
		}
		if (params?.page_size) {
			queryParams.page_size = String(params.page_size);
		}

		return this.fetchAllPages<StandingCharge>(
			`/products/${productCode}/${fuelSegment}/${tariffCode}/standing-charges/`,
			{ auth: false, params: queryParams },
		);
	}

	async getGridSupplyPoint(postcode: string): Promise<GridSupplyPoint[]> {
		const data = await this.fetch<PaginatedResponse<GridSupplyPoint>>(
			"/industry/grid-supply-points/",
			{
				auth: false,
				params: { postcode },
			},
		);
		return data.results;
	}
}
