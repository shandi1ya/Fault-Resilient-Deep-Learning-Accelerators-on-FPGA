import {
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

// An append-only journal keeps earlier decisions available even after a revision.
export const entries = sqliteTable(
  "lab_entries",
  {
    owner: text("owner").notNull(),
    id: text("id").notNull(),
    version: integer("version").notNull(),
    body: text("body").notNull(),
    updated: text("updated").notNull(),
  },
  (t) => [primaryKey({ columns: [t.owner, t.id, t.version] })],
);
