import { Router } from "express";
import { getStreakRoute } from "./get-streak/get-streak.route.js";
import { completeDayRoute } from "./complete-day/complete-day.route.js";

export const streakRouter = Router();

streakRouter.use(getStreakRoute);
streakRouter.use(completeDayRoute);