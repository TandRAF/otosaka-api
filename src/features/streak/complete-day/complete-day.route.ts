import { Router } from "express";
import { DEMO_USER_ID } from "../../../shared/demo-user.js";
import { completeDayHeadersSchema } from "./complete-day.schema.js";
import { completeDay } from "./complete-day.usecase.js";

export const completeDayRoute = Router();

completeDayRoute.post("/streak/complete", (req, res) => {
  const headers = completeDayHeadersSchema.parse(req.headers);

  const result = completeDay({
    userId: DEMO_USER_ID,
    timeZone: headers["x-timezone"],
  });

  res.json(result);
});