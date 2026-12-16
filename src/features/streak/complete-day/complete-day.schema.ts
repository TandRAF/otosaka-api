import { z } from "zod";
import { timeZoneSchema } from "../streak.shared.js";

export const completeDayHeadersSchema = z.object({
  "x-timezone": timeZoneSchema,
});

export type { StreakResponse as CompleteDayResponse } from "../get-streak/get-streak.schema.js";