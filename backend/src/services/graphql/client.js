import { request } from "undici";
import { config } from "../../config/env.js";

export class GraphQLError extends Error {
  constructor(errors, message = "GraphQL error") {
    super(message);
    this.errors = errors;
  }
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function gql(query, variables = {}, operationName) {
  const body = JSON.stringify({ query, variables, operationName });
  const res = await request(config.graphqlUrl, {
    method: "POST",
    headersTimeout: 10_000,
    bodyTimeout: 15_000,
    signal: AbortSignal.timeout(20_000),
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      referer: "https://leetcode.com",
      "user-agent": "Mozilla/5.0 (compatible; sastracode/1.0; +https://github.com/)",
    },
    body,
  });

  if (res.statusCode === 429) {
    await res.body.dump?.();
    throw new HttpError(429, "LeetCode rate limited");
  }
  if (res.statusCode >= 500) {
    await res.body.dump?.();
    throw new HttpError(res.statusCode, `LeetCode upstream ${res.statusCode}`);
  }
  if (res.statusCode < 200 || res.statusCode >= 300) {
    await res.body.dump?.();
    throw new HttpError(res.statusCode, `LeetCode returned HTTP ${res.statusCode}`);
  }

  const contentType = String(res.headers?.["content-type"] ?? "");
  if (!contentType.toLowerCase().includes("json")) {
    await res.body.dump?.();
    throw new HttpError(502, "LeetCode returned non-JSON response");
  }

  const json = await res.body.json();
  if (json.errors && json.errors.length) {
    throw new GraphQLError(json.errors, json.errors.map((e) => e.message).join("; "));
  }
  if (!json.data) throw new GraphQLError(null, "Empty GraphQL response");
  return json.data;
}
