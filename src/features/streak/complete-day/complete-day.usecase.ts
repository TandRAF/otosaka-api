import { sql } from "drizzle-orm";
import { db } from "../../../shared/db/client.js";
import { streakDays } from "../../../shared/db/schema.js";
import { todayIn } from "../streak.shared.js";
import type { CompleteDayResponse } from "./complete-day.schema.js";
import { getStreak } from "../get-streak/get-streak.use-case.js";

type CompleteDayInput = { userId: string; timeZone: string };

export function completeDay({ userId, timeZone }: CompleteDayInput): CompleteDayResponse {
  const day = todayIn(timeZone);

  db.insert(streakDays)
    .values({ userId, day })
    .onConflictDoUpdate({
      target: [streakDays.userId, streakDays.day],
      set: { quizzesCompleted: sql`${streakDays.quizzesCompleted} + 1` },
    })
    .run();

  return getStreak({ userId, timeZone });
}