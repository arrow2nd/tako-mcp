/** ページネーション付きレスポンス */
export type PaginatedResponse<T> = {
	count: number;
	next: string | null;
	previous: string | null;
	results: T[];
};

/** メーター契約情報 */
export type Agreement = {
	tariff_code: string;
	valid_from: string;
	valid_to: string | null;
};

/** メーター情報 */
export type Meter = {
	serial_number: string;
	registers: {
		identifier: string;
		rate: string;
		is_settlement_register: boolean;
	}[];
};

/** 電気メーターポイント */
export type ElectricityMeterPoint = {
	mpan: string;
	profile_class: number;
	consumption_standard: number;
	meters: Meter[];
	agreements: Agreement[];
};

/** ガスメーターポイント */
export type GasMeterPoint = {
	mprn: string;
	consumption_standard: number;
	meters: Meter[];
	agreements: Agreement[];
};

/** 物件情報 */
export type Property = {
	id: number;
	moved_in_at: string | null;
	moved_out_at: string | null;
	address_line_1: string;
	address_line_2: string;
	address_line_3: string;
	town: string;
	county: string;
	postcode: string;
	electricity_meter_points: ElectricityMeterPoint[];
	gas_meter_points: GasMeterPoint[];
};

/** アカウント情報（API レスポンス） */
export type AccountResponse = {
	number: string;
	properties: Property[];
};

/** 消費量データ */
export type ConsumptionData = {
	consumption: number;
	interval_start: string;
	interval_end: string;
};

/** 消費量取得パラメータ */
export type ConsumptionParams = {
	period_from: string;
	period_to: string;
	group_by?: "day" | "week" | "month" | "quarter";
	order_by?: "period" | "-period";
	page_size?: number;
};

/** プロダクト一覧の項目 */
export type Product = {
	code: string;
	full_name: string;
	display_name: string;
	description: string;
	is_variable: boolean;
	is_green: boolean;
	is_tracker: boolean;
	is_prepay: boolean;
	is_business: boolean;
	is_restricted: boolean;
	term: number | null;
	brand: string;
	available_from: string | null;
	available_to: string | null;
	links: { href: string; method: string; rel: string }[];
};

/** プロダクト一覧フィルタ */
export type ProductFilter = {
	is_variable?: boolean;
	is_green?: boolean;
	is_business?: boolean;
	available_at?: string;
	is_prepay?: boolean;
};

/** プロダクト詳細 */
export type ProductDetail = Product & {
	direction: string;
	single_register_electricity_tariffs: Record<string, TariffDetail>;
	dual_register_electricity_tariffs: Record<string, TariffDetail>;
	single_register_gas_tariffs: Record<string, TariffDetail>;
	sample_quotes: Record<string, unknown>;
	sample_consumption: Record<string, unknown>;
};

/** タリフ詳細 */
export type TariffDetail = {
	direct_debit_monthly: TariffRateInfo;
	direct_debit_quarterly: TariffRateInfo;
	varying: TariffRateInfo;
	prepayment: TariffRateInfo;
};

/** タリフ料金情報 */
export type TariffRateInfo = {
	code: string;
	standard_unit_rate_exc_vat: number;
	standard_unit_rate_inc_vat: number;
	standing_charge_exc_vat: number;
	standing_charge_inc_vat: number;
	online_discount_exc_vat: number;
	online_discount_inc_vat: number;
	dual_fuel_discount_exc_vat: number;
	dual_fuel_discount_inc_vat: number;
	exit_fees_exc_vat: number;
	exit_fees_inc_vat: number;
	exit_fees_type: string;
	links: { href: string; method: string; rel: string }[];
};

/** 単位料金 */
export type Rate = {
	value_exc_vat: number;
	value_inc_vat: number;
	valid_from: string;
	valid_to: string | null;
	payment_method: string | null;
};

/** 基本料金（スタンディングチャージ） */
export type StandingCharge = {
	value_exc_vat: number;
	value_inc_vat: number;
	valid_from: string;
	valid_to: string | null;
	payment_method: string | null;
};

/** 期間指定パラメータ */
export type PeriodParams = {
	period_from?: string;
	period_to?: string;
	page_size?: number;
};

/** グリッド供給ポイント */
export type GridSupplyPoint = {
	group_id: string;
};

/** 内部で使用するメーター解決済み情報 */
export type ResolvedMeterInfo = {
	electricity: {
		mpan: string;
		serialNumber: string;
	} | null;
	gas: {
		mprn: string;
		serialNumber: string;
	} | null;
};
