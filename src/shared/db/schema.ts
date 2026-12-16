import { randomUUID } from "node:crypto";
import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/sqlite-core";

// ---------- shared column helpers ----------

const id = () => text("id").primaryKey().$defaultFn(() => randomUUID());

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

const updatedAt = () =>
  integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date());

// ---------- auth ----------

export const users = sqliteTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  // Empty for accounts that only sign in with Google.
  passwordHash: text("password_hash"),
  // Empty for accounts that only sign in with a password.
  googleId: text("google_id").unique(),
  createdAt: createdAt(),
});

export const refreshTokens = sqliteTable(
  "refresh_tokens",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // A hash of the token. The raw token only lives in the user's cookie.
    tokenHash: text("token_hash").notNull().unique(),
    // All tokens from one login share a family. If an old token is reused,
    // the whole family is revoked, which signals a stolen token.
    familyId: text("family_id").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    revokedAt: integer("revoked_at", { mode: "timestamp_ms" }),
    createdAt: createdAt(),
  },
  (table) => [index("refresh_tokens_user_id_idx").on(table.userId)],
);

export const verificationCodes = sqliteTable("verification_codes", {
  id: id(),
  email: text("email").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  verifiedAt: integer("verified_at", { mode: "timestamp_ms" }),
  createdAt: createdAt(),
});

// ---------- streak ----------

// One row per user per day on which they completed at least one quiz.
// The weekly view and the current streak are both read from this table.
export const streakDays = sqliteTable(
  "streak_days",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // The user's local date, "YYYY-MM-DD", so the day changes at their midnight
    day: text("day").notNull(),
    quizzesCompleted: integer("quizzes_completed").notNull().default(1),
    createdAt: createdAt(),
  },
  (table) => [uniqueIndex("streak_days_user_day_idx").on(table.userId, table.day)],
);

// ---------- tags ----------

// Each user has their own tags, used on both decks and cards, and as filters.
// Stored lowercase, e.g. "verbs", "n5". The same name can't exist twice per user.
export const tags = sqliteTable(
  "tags",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: createdAt(),
  },
  (table) => [uniqueIndex("tags_user_name_idx").on(table.userId, table.name)],
);

// ---------- decks ----------

export const decks = sqliteTable(
  "decks",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("decks_user_id_idx").on(table.userId)],
);

// Tags on a deck (many-to-many): used to filter the deck list
export const deckTags = sqliteTable(
  "deck_tags",
  {
    deckId: text("deck_id")
      .notNull()
      .references(() => decks.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.deckId, table.tagId] }),
    index("deck_tags_tag_id_idx").on(table.tagId),
  ],
);

// ---------- cards ----------

export const cards = sqliteTable(
  "cards",
  {
    id: id(),
    deckId: text("deck_id")
      .notNull()
      .references(() => decks.id, { onDelete: "cascade" }),
    front: text("front").notNull(),
    back: text("back").notNull(),
    // Order of the card inside the deck
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("cards_deck_id_position_idx").on(table.deckId, table.position)],
);

// Tags on a card (many-to-many): used to play only some cards inside a deck
export const cardTags = sqliteTable(
  "card_tags",
  {
    cardId: text("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.cardId, table.tagId] }),
    index("card_tags_tag_id_idx").on(table.tagId),
  ],
);