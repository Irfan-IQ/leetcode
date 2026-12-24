export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    // Skip routine health-check noise unless it failed
    if (req.path === "/api/health" && res.statusCode < 400) return;

    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const entry = {
      ts: new Date().toISOString(),
      level: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
      msg: "http_request",
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 10) / 10,
    };
    const line = JSON.stringify(entry);
    if (res.statusCode >= 500) console.error(line);
    else console.log(line);
  });
  next();
}
