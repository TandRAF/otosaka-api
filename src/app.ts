import express from "express";
import { healthRouter } from "./features/health/health.route.js";
import { errorHandler } from "./shared/http/error-handler.js";

export const app = express();

app.use(express.json());

// routes
app.use(healthRouter);

// 404 for unknown routes
app.use((_req, res) => {
  res.status(404).json({ message: "Not found" });
});

// error handler, always last
app.use(errorHandler);