import { db, sqlite } from "./client.js";
import { streakDays, users } from "./schema.js";
import { DEMO_USER_EMAIL, DEMO_USER_ID } from "../demo-user.js";

const TIME_ZONE = "Europe/Bucharest";

function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

function daysAgo(n: number): string {
  const d = new Date(`${today()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}


db.insert(users)
  .values({ id: DEMO_USER_ID, email: DEMO_USER_EMAIL })
  .onConflictDoNothing()
  .run();

const seedDays = [
  { day: daysAgo(1), quizzesCompleted: 2 },
  { day: daysAgo(2), quizzesCompleted: 1 },
  { day: daysAgo(3), quizzesCompleted: 3 },
  { day: daysAgo(4), quizzesCompleted: 1 },
  { day: daysAgo(7), quizzesCompleted: 1 },
  { day: daysAgo(8), quizzesCompleted: 2 },
];

db.insert(streakDays)
  .values(seedDays.map((d) => ({ userId: DEMO_USER_ID, ...d })))
  .onConflictDoNothing()
  .run();

console.log(`Seeded demo user and ${seedDays.length} streak days`);
sqlite.close();