import { z } from "zod";
import { readEntries, owner, append } from "../../storage";
import { kinds, states, safeURL, fields } from "../../model";
export const dynamic = "force-dynamic";
const id = z.string().regex(/^[a-z0-9_-]{1,64}$/i);
const schema = z
  .object({
    id,
    kind: z.enum(kinds),
    title: z.string().trim().min(1).max(360),
    version: z.number().int().min(0),
    status: z.string(),
    fields: z.record(z.string().max(32), z.string().max(18000)),
    archived: z.boolean(),
    updated: z.string().max(40),
  })
  .refine(
    (e) =>
      states[e.kind].includes(e.status) &&
      (!e.fields.url || !!safeURL(e.fields.url)) &&
      Object.keys(e.fields).every((k) =>
        fields[e.kind].some(([key]) => key === k),
      ),
  );
const send = (d: unknown, status = 200) =>
  Response.json(d, { status, headers: { "Cache-Control": "no-store" } });
export async function GET(req: Request) {
  const uid = await owner();
  if (!uid)
    return send({ error: "Sign in again to open your workspace." }, 401);
  const key = new URL(req.url).searchParams.get("id") || undefined;
  if (key && !id.safeParse(key).success)
    return send({ error: "Invalid reference." }, 400);
  return send(await readEntries(uid, key));
}
export async function POST(req: Request) {
  const uid = await owner();
  if (!uid) return send({ error: "Sign in again before saving." }, 401);
  if (
    req.headers.get("x-btp-write") !== "1" ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return send({ error: "Unsupported request." }, 403);
  const raw = await req.text();
  if (raw.length > 180000)
    return send(
      { error: "This entry is too long. Please split it into two entries." },
      413,
    );
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return send({ error: "Invalid entry." }, 400);
  }
  const valid = schema.safeParse(body);
  if (!valid.success)
    return send(
      { error: "Check the entry title, URL and field lengths." },
      400,
    );
  const saved = await append(uid, valid.data);
  return saved
    ? send(saved)
    : send(
        {
          error:
            "A newer revision exists. Copy any unsaved text, then reopen the latest entry.",
        },
        409,
      );
}
