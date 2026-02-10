import type {
	Account,
	GraphQLResponse,
	HalfHourlyReading,
	PostalArea,
} from "./types.js";

const BASE_URL = "https://api.oejp-kraken.energy/v1/graphql/";

const OBTAIN_TOKEN_MUTATION = `
mutation obtainKrakenToken($input: ObtainJSONWebTokenInput!) {
  obtainKrakenToken(input: $input) {
    token
  }
}
`;

const ACCOUNT_QUERY = `
query account($accountNumber: String!) {
  account(accountNumber: $accountNumber) {
    number
    status
    balance
    properties {
      id
      address
      electricitySupplyPoints {
        spin
        status
        meters {
          serialNumber
        }
        agreements {
          id
          validFrom
          validTo
          product {
            ... on ProductInterface {
              code
              displayName
              standingChargePricePerDay
            }
          }
        }
      }
    }
  }
}
`;

const HALF_HOURLY_READINGS_QUERY = `
query halfHourlyReadings($accountNumber: String!, $fromDatetime: DateTime, $toDatetime: DateTime) {
  account(accountNumber: $accountNumber) {
    properties {
      electricitySupplyPoints {
        halfHourlyReadings(fromDatetime: $fromDatetime, toDatetime: $toDatetime) {
          startAt
          endAt
          value
          costEstimate
          consumptionStep
          consumptionRateBand
        }
      }
    }
  }
}
`;

const POSTAL_AREAS_QUERY = `
query postalAreas($postcode: String!) {
  postalAreas(postcode: $postcode) {
    postcode
    prefecture
    city
    area
  }
}
`;

/** トークンのキャッシュ有効期間（55分） JWT 有効期限は60分 */
const TOKEN_TTL_MS = 55 * 60 * 1000;

export class OctopusClient {
	private email: string;
	private password: string;
	private accountNumber: string;

	private cachedToken: string | null = null;
	private tokenExpiresAt = 0;

	constructor(email: string, password: string, accountNumber: string) {
		this.email = email;
		this.password = password;
		this.accountNumber = accountNumber;
	}

	private async obtainToken(): Promise<string> {
		if (this.cachedToken && Date.now() < this.tokenExpiresAt) {
			return this.cachedToken;
		}

		const data = await this.graphqlPublic<{
			obtainKrakenToken: { token: string };
		}>(OBTAIN_TOKEN_MUTATION, {
			input: { email: this.email, password: this.password },
		});

		this.cachedToken = data.obtainKrakenToken.token;
		this.tokenExpiresAt = Date.now() + TOKEN_TTL_MS;

		return this.cachedToken;
	}

	/** 認証なしの GraphQL リクエスト */
	private async graphqlPublic<T>(
		query: string,
		variables?: Record<string, unknown>,
	): Promise<T> {
		const response = await fetch(BASE_URL, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ query, variables }),
		});

		if (!response.ok) {
			throw new Error(
				`GraphQL HTTP error: ${response.status} ${response.statusText}`,
			);
		}

		const json = (await response.json()) as GraphQLResponse<T>;

		if (json.errors?.length) {
			throw new Error(json.errors.map((e) => e.message).join(", "));
		}

		if (!json.data) {
			throw new Error("No data in GraphQL response");
		}

		return json.data;
	}

	/** 認証付き GraphQL リクエスト */
	private async graphql<T>(
		query: string,
		variables?: Record<string, unknown>,
	): Promise<T> {
		const token = await this.obtainToken();

		const response = await fetch(BASE_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: token,
			},
			body: JSON.stringify({ query, variables }),
		});

		if (!response.ok) {
			throw new Error(
				`GraphQL HTTP error: ${response.status} ${response.statusText}`,
			);
		}

		const json = (await response.json()) as GraphQLResponse<T>;

		if (json.errors?.length) {
			throw new Error(json.errors.map((e) => e.message).join(", "));
		}

		if (!json.data) {
			throw new Error("No data in GraphQL response");
		}

		return json.data;
	}

	async getAccount(): Promise<Account> {
		const data = await this.graphql<{ account: Account }>(ACCOUNT_QUERY, {
			accountNumber: this.accountNumber,
		});
		return data.account;
	}

	async getElectricityConsumption(
		from: string,
		to: string,
	): Promise<HalfHourlyReading[]> {
		const data = await this.graphql<{
			account: {
				properties: {
					electricitySupplyPoints: {
						halfHourlyReadings: HalfHourlyReading[];
					}[];
				}[];
			};
		}>(HALF_HOURLY_READINGS_QUERY, {
			accountNumber: this.accountNumber,
			fromDatetime: from,
			toDatetime: to,
		});

		return data.account.properties.flatMap((p) =>
			p.electricitySupplyPoints.flatMap((sp) => sp.halfHourlyReadings),
		);
	}

	async getPostalAreas(postcode: string): Promise<PostalArea[]> {
		const data = await this.graphqlPublic<{
			postalAreas: PostalArea[];
		}>(POSTAL_AREAS_QUERY, { postcode });

		return data.postalAreas;
	}
}
