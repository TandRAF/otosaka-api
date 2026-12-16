import { Router } from "express";
import { sqlite } from "../../shared/db/client.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  try {
    sqlite.prepare("SELECT 1").get();
    res.json({ status: "ok", database: "up" });
  } catch {
    res.status(503).json({ status: "error", database: "down" });
  }
});