import { Router } from "express";
import { DEMO_USER_ID } from "../../../shared/demo-user.js";
import { getStreakHeadersSchema } from "./get-streak.schema.js";
import { getStreak } from "./get-streak.use-case.js";

export const getStreakRoute = Router();

getStreakRoute.get("/streak", (req, res) => {
  const headers = getStreakHeadersSchema.parse(req.headers);

  const result = getStreak({
    userId: DEMO_USER_ID,
    timeZone: headers["x-timezone"],
  });

  res.json(result);
});