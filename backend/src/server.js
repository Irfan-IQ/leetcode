import http from "http";
import { config } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { createApp } from "./app.js";
import { initSockets } from "./sockets/index.js";
import { startScheduler, stopScheduler } from "./jobs/scheduler.js";

async function bootstrap() {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);
  const io = initSockets(server);

  server.listen(config.port, () => {
    console.log(`[sastracode-backend] listening on http://localhost:${config.port}`);
    startScheduler();
  });

  const shutdown = (signal) => {
    console.log(`[sastracode-backend] received ${signal}, shutting down...`);
    stopScheduler();
    const forceTimer = setTimeout(() => process.exit(1), 10_000);
    forceTimer.unref?.();
    io.close();
    server.close(async () => {
      clearTimeout(forceTimer);
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

bootstrap().catch((err) => {
  console.error("[sastracode-backend] fatal startup error:", err);
  process.exit(1);
});
