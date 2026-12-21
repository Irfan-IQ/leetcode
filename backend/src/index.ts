import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config";
import { router, errorHandler } from "./routes";
import { usersRouter } from "./routes/users";
import { authRouter } from "./routes/auth";
import { accountRouter } from "./routes/account";
import { leetcodeRouter } from "./routes/leetcode";
import { developersRouter } from "./routes/developers";
import { loadSession } from "./auth/session";
import { startScheduler } from "./services/scheduler";

const app = express();
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(loadSession);
app.use("/api", router);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/account", accountRouter);
app.use("/api/leetcode", leetcodeRouter);
app.use("/api/developers", developersRouter);
app.use(errorHandler);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[leetcode-backend] listening on http://localhost:${config.port}`);
  startScheduler();
});
