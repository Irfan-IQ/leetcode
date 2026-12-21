import { request } from "undici";
import { config } from "../config";

export class GraphQLError extends Error {
  constructor(public errors: unknown, message = "GraphQL error") {
    super(message);
  }
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface GqlResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function gql<T>(
  query: string,
  variables: Record<string, unknown> = {},
  operationName?: string,
): Promise<T> {
  const body = JSON.stringify({ query, variables, operationName });
  const res = await request(config.graphqlUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      referer: "https://leetcode.com",
      "user-agent":
        "Mozilla/5.0 (compatible; leetcode-dashboard/0.1; +https://github.com/)",
    },
    body,
  });

  if (res.statusCode === 429) {
    throw new HttpError(429, "LeetCode rate limited");
  }
  if (res.statusCode >= 500) {
    throw new HttpError(res.statusCode, `LeetCode upstream ${res.statusCode}`);
  }
  const json = (await res.body.json()) as GqlResponse<T>;
  if (json.errors && json.errors.length) {
    throw new GraphQLError(json.errors, json.errors.map((e) => e.message).join("; "));
  }
  if (!json.data) throw new GraphQLError(null, "Empty GraphQL response");
  return json.data;
}
