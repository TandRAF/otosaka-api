import { z } from "zod";
import { timeZoneSchema } from "../streak.shared.js";

export const getStreakHeadersSchema = z.object({
  "x-timezone": timeZoneSchema,
});

export const streakDaySchema = z.object({
  day: z.string(),
  completed: z.boolean(),
  isToday: z.boolean(),
});

export const streakResponseSchema = z.object({
  currentStreak: z.number().int(),
  completedToday: z.boolean(),
  week: z.array(streakDaySchema),
});

export type StreakResponse = z.infer<typeof streakResponseSchema>;