/** GraphQL レスポンスのラッパー */
export type GraphQLResponse<T> = {
	data?: T;
	errors?: { message: string }[];
};

/** アカウント情報 */
export type Account = {
	number: string;
	status: string;
	balance: number;
	properties: Property[];
};

/** 物件情報 */
export type Property = {
	id: string;
	address: string;
	electricitySupplyPoints: ElectricitySupplyPoint[];
};

/** 電力供給ポイント */
export type ElectricitySupplyPoint = {
	spin: string;
	status: string;
	meters: ElectricityMeter[];
	agreements: Agreement[];
};

/** 電力メーター */
export type ElectricityMeter = {
	serialNumber: string;
};

/** 契約情報 */
export type Agreement = {
	id: number;
	validFrom: string;
	validTo: string | null;
	product: ProductInfo | null;
};

/** プロダクト情報（ProductInterface から取得） */
export type ProductInfo = {
	code: string;
	displayName: string;
	standingChargePricePerDay: string | null;
};

/** 30分単位の電力消費量 */
export type HalfHourlyReading = {
	startAt: string;
	endAt: string;
	value: string;
	costEstimate: string | null;
	consumptionStep: number | null;
	consumptionRateBand: string | null;
};

/** 郵便番号エリア情報 */
export type PostalArea = {
	postcode: string;
	prefecture: string;
	city: string;
	area: string;
};
