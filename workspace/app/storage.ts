import { getChatGPTUser } from "./chatgpt-auth";
import { getDb } from "@/db";
import { entries } from "@/db/schema";
import { and, eq, desc, sql } from "drizzle-orm";
import type { Entry } from "./model";
export async function owner() {
  const user = await getChatGPTUser();
  return (
    user?.userId ||
    (process.env.NODE_ENV === "development" ? "local-preview" : null)
  );
}
export async function readEntries(user: string, id?: string): Promise<Entry[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(entries)
    .where(
      and(
        eq(entries.owner, user),
        id
          ? eq(entries.id, id)
          : sql`${entries.version} = (SELECT MAX(v.version) FROM lab_entries AS v WHERE v.owner = ${entries.owner} AND v.id = ${entries.id})`,
      ),
    )
    .orderBy(desc(entries.updated), desc(entries.version));
  return rows.map((r) => ({
    ...JSON.parse(r.body),
    version: r.version,
    updated: r.updated,
  }));
}
export async function append(user: string, item: Entry) {
  const db = getDb();
  const latest = await db
    .select({ v: entries.version, body: entries.body })
    .from(entries)
    .where(and(eq(entries.owner, user), eq(entries.id, item.id)))
    .orderBy(desc(entries.version))
    .limit(1);
  if (
    (latest[0]?.v ?? 0) !== item.version ||
    (latest.length && JSON.parse(latest[0].body).kind !== item.kind)
  )
    return null;
  const updated = new Date().toISOString(),
    version = item.version + 1;
  const rows = await db
    .insert(entries)
    .values({
      owner: user,
      id: item.id,
      version,
      updated,
      body: JSON.stringify(item),
    })
    .onConflictDoNothing()
    .returning({ v: entries.version });
  return rows.length ? { ...item, updated, version } : null;
}
