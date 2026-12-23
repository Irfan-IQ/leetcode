import { ZodError } from "zod";
import { config } from "../config/env.js";
import { GraphQLError, HttpError } from "../services/graphql/client.js";

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "Route not found" });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.issues[0]?.message ?? "invalid input" });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof GraphQLError) {
    return res.status(502).json({ error: err.message, graphqlErrors: err.errors });
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? "field";
    return res.status(409).json({ error: `${field} already in use` });
  }
  if (err?.name === "CastError") {
    return res.status(400).json({ error: "invalid id format" });
  }
  const message = err instanceof Error ? err.message : "unknown error";
  console.error("[api error]", message);
  res.status(500).json({ error: config.isProd ? "Internal server error" : message });
}
