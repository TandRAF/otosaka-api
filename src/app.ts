import express from "express";
import { healthRouter } from "./features/health/health.route.js";
import { streakRouter } from "./features/streak/streak.router.js";
import { errorHandler } from "./shared/http/error-handler.js";

export const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));


const api = express.Router();
api.use(healthRouter);
api.use(streakRouter);

app.use("/api", api);

app.use((_req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use(errorHandler);