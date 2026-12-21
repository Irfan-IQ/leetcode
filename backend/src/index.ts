import express from "express";
import cors from "cors";
import { config } from "./config";
import { router, errorHandler } from "./routes";
import { usersRouter } from "./routes/users";
import { startScheduler } from "./services/scheduler";

const app = express();
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use("/api", router);
app.use("/api/users", usersRouter);
app.use(errorHandler);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[leetcode-backend] listening on http://localhost:${config.port}`);
  startScheduler();
});
