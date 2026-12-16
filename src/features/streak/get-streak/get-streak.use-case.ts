import { and, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "../../../shared/db/client.js";
import { streakDays } from "../../../shared/db/schema.js";
import { addDays, mondayOf, todayIn } from "../streak.shared.js";
import type { StreakResponse } from "./get-streak.schema.js";

type GetStreakInput = { userId: string; timeZone: string };

export function getStreak({ userId, timeZone }: GetStreakInput): StreakResponse {
  const today = todayIn(timeZone);

  const rows = db
    .select({ day: streakDays.day })
    .from(streakDays)
    .where(eq(streakDays.userId, userId))
    .orderBy(desc(streakDays.day))
    .limit(366)
    .all();

  const doneDays = new Set(rows.map((r) => r.day));

  // If today isn't done yet, the streak is still alive from yesterday
  let cursor = doneDays.has(today) ? today : addDays(today, -1);
  let currentStreak = 0;
  while (doneDays.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  // This week, Monday to Sunday
  const monday = mondayOf(today);
  const sunday = addDays(monday, 6);

  const weekRows = db
    .select({ day: streakDays.day })
    .from(streakDays)
    .where(
      and(
        eq(streakDays.userId, userId),
        gte(streakDays.day, monday),
        lte(streakDays.day, sunday),
      ),
    )
    .all();

  const weekDone = new Set(weekRows.map((r) => r.day));

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    return { day, completed: weekDone.has(day), isToday: day === today };
  });

  return { currentStreak, completedToday: doneDays.has(today), week };
}