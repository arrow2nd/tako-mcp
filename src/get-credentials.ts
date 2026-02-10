import * as readline from "node:readline/promises";

const DEFAULT_GRAPHQL_URL = "https://api.oejp-kraken.energy/v1/graphql/";

const OBTAIN_TOKEN_MUTATION = `
mutation obtainKrakenToken($input: ObtainJSONWebTokenInput!) {
  obtainKrakenToken(input: $input) {
    token
  }
}
`;

const GET_ACCOUNT_QUERY = `
query accountViewer {
  viewer {
    accounts {
      number
    }
  }
}
`;

async function graphqlRequest<T>(
	url: string,
	query: string,
	variables?: Record<string, unknown>,
	token?: string,
): Promise<T> {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	};
	if (token) {
		headers.authorization = `JWT ${token}`;
	}

	const response = await fetch(url, {
		method: "POST",
		headers,
		body: JSON.stringify({ query, variables }),
	});

	const data = (await response.json()) as {
		data?: T;
		errors?: { message: string }[];
	};

	if (data.errors?.length) {
		throw new Error(data.errors.map((e) => e.message).join(", "));
	}

	if (!data.data) {
		throw new Error("No data in GraphQL response");
	}

	return data.data;
}

async function getToken(
	url: string,
	email: string,
	password: string,
): Promise<string> {
	const data = await graphqlRequest<{
		obtainKrakenToken: { token: string };
	}>(url, OBTAIN_TOKEN_MUTATION, {
		input: { email, password },
	});

	return data.obtainKrakenToken.token;
}

async function getAccountNumber(url: string, token: string): Promise<string> {
	const data = await graphqlRequest<{
		viewer: { accounts: { number: string }[] };
	}>(url, GET_ACCOUNT_QUERY, undefined, token);

	const accounts = data.viewer.accounts;
	if (accounts.length === 0) {
		throw new Error("No accounts found");
	}

	return accounts[0].number;
}

async function prompt(
	rl: readline.Interface,
	message: string,
): Promise<string> {
	const answer = await rl.question(message);
	return answer.trim();
}

async function main() {
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stderr,
	});

	try {
		const graphqlUrl = process.env.KRAKEN_GRAPHQL_URL ?? DEFAULT_GRAPHQL_URL;

		console.error(`Kraken GraphQL API: ${graphqlUrl}`);
		console.error("");

		const email = await prompt(rl, "Email: ");
		const password = await prompt(rl, "Password: ");
		console.error("");

		console.error("Authenticating...");
		const token = await getToken(graphqlUrl, email, password);

		console.error("Fetching account number...");
		const accountNumber = await getAccountNumber(graphqlUrl, token);

		console.error("");
		console.error("Done! Set the following environment variables:");
		console.error("");
		console.log(`OCTOPUS_API_KEY=${token}`);
		console.log(`OCTOPUS_ACCOUNT_NUMBER=${accountNumber}`);
	} finally {
		rl.close();
	}
}

main().catch((err) => {
	console.error(`Error: ${err instanceof Error ? err.message : err}`);
	process.exit(1);
});
