import { checkAttachment, chunkSize, verifyFile } from "./files";
import { fields, kinds, safeURL, states, type Entry } from "./model";

const utf8 = new TextEncoder();
const syncPath = "/api/team";
const preference = "btp-active-team-v1";
const keyPattern = /^[a-f0-9]{64}(?:[.][a-f0-9]{64})?$/;
type Row = { id: string; payload: string; version: number; seq?: number };

const hex = (data: Uint8Array) =>
  Array.from(data, n => n.toString(16).padStart(2, "0")).join("");

export function activeTeam(): string {
  const key = localStorage.getItem(preference) || "";
  return keyPattern.test(key) ? key : "";
}

export function rememberTeam(key: string) {
  if (key) localStorage.setItem(preference, key);
  else localStorage.removeItem(preference);
}

export function takeInvite() {
  if (!location.hash.startsWith("#team=")) return "";
  const key = location.hash.slice(6);
  history.replaceState(null, "", location.pathname);
  return keyPattern.test(key) ? key : "invalid";
}

export function teamURL(key: string) {
  return location.origin + "/#team=" + key;
}

function encode(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(s);
}

export function validate(e: Entry, row: Pick<Row,"id"|"version">) {
  if (e?.attachment !== undefined) checkAttachment(e);
  if (!e || !/^[a-z0-9_-]{1,64}$/i.test(e.id) || !Number.isSafeInteger(e.version) || e.version<0 || e.id !== row.id || e.version !== row.version ||
    !kinds.includes(e.kind) || !states[e.kind].includes(e.status) ||
    typeof e.title !== "string" || !e.title.trim() || e.title.length > 360 ||
    typeof e.archived !== "boolean" || typeof e.updated !== "string" ||
    typeof e.fields !== "object" || Array.isArray(e.fields) || !e.fields || typeof e.fields !== "object" ||
    Object.entries(e.fields).some(([k,v]) =>
      typeof v !== "string" || !fields[e.kind].some(([field]) => k === field)) ||
    (e.fields.url && !safeURL(e.fields.url))) {
    throw Error("A shared entry could not be verified.");
  }
}

export function newTeamKey() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}

export async function connectTeam(secret: string) {
  if (!keyPattern.test(secret)) throw Error("Invalid team link. Ask for a fresh copy.");
  // Domain-separated keys. The URL fragment stays on the client.
  const [access,content=access]=secret.split(".");
  const derive = (purpose: string, material=content) => crypto.subtle.digest(
    "SHA-256", utf8.encode("btp-lab:v1:" + purpose + ":" + material),
  );
  const token = hex(new Uint8Array(await derive("access",access)));
  const key = await crypto.subtle.importKey("raw", await derive("entries"), "AES-GCM", false, ["encrypt","decrypt"]);
  const binding = (id: string, version: number) => utf8.encode(JSON.stringify([id, version]));

  async function seal(entry: Entry): Promise<Row> {
    const { id, version } = entry;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
      {name: "AES-GCM", iv, additionalData: binding(id, version)}, key,
      utf8.encode(JSON.stringify(entry)),
    );
    const buffer = new Uint8Array(12 + ciphertext.byteLength);
    buffer.set(iv);
    buffer.set(new Uint8Array(ciphertext), 12);
    return {id, version, payload: encode(buffer)};
  }

  async function unseal(row: Row): Promise<Entry> {
    const bytes = Uint8Array.from(atob(row.payload), c => c.charCodeAt(0));
    const clear = await crypto.subtle.decrypt({
      name: "AES-GCM", iv: bytes.slice(0,12), additionalData: binding(row.id, row.version),
    }, key, bytes.slice(12));
    const entry = JSON.parse(new TextDecoder().decode(clear));
    validate(entry, row);
    return entry;
  }

  async function call(op: string, args: object) {
    const request=(direct:boolean)=>fetch(direct?"https://btp-lab-team-sync-aks.selectbard1024.chatgpt.site/api/team":syncPath, {
      method: "POST", cache: "no-store", credentials: "omit", redirect: "error",
      headers: {"Content-Type": direct?"text/plain":"application/json"},
      body: JSON.stringify({op, token, ...args}),
      signal: AbortSignal.timeout(15000),
    });
    // The production origin is explicitly allowed by the sync service.
    // Keep the same-origin route for clients without a direct connection.
    const production=typeof location!=="undefined"&&location.origin==="https://fault-resilient-deep-learning-accel.vercel.app";
    const result=production ? await request(true).catch(()=>request(false)) : await request(false);
    if (result.status === 409 && op === "write") return null;
    if (result.status === 404) throw Error(op==="file" ? "Attachment missing." : "Team link invalid or replaced. Ask for the latest link.");
    if (result.status === 413) throw Error("Upload or team storage limit reached. Save a backup.");
    if (!result.ok || !result.headers.get("content-type")?.includes("application/json"))
      throw Error("Team sync unavailable (HTTP "+result.status+"). Check your connection and retry.");
    const data = await result.json() as {ok?: boolean; rows?: Row[]; payload?:string};
    if (op==="file" && data.payload) return [{id:"file",version:1,payload:data.payload}];
    if (op === "read" || op === "history") {
      if (!Array.isArray(data.rows)) throw Error("Incomplete response. Retry sync.");
      return data.rows;
    }
    if (data.ok !== true) throw Error("Save was not confirmed. Please refresh.");
    return [];
  }

  let cursor = 0;
  let pending: Promise<Entry[]> | undefined;
  async function pull() {
    let after = cursor;
    const entries: Entry[] = [];
    for (;;) {
      const rows = (await call("read", {after}))!;
      entries.push(...await Promise.all(rows.map(unseal)));
      if (rows.length) {
        const last = rows[rows.length - 1].seq;
        if (!last || last <= after) throw Error("Invalid team revision.");
        after = last;
      }
      if (rows.length < 50) break;
    }
    cursor = after;
    return entries;
  }
  return {
    async rotate(next:string) {
      if (!/^[a-f0-9]{64}$/.test(next)) throw Error("Invalid new invite");
      await call("rotate",{next:hex(new Uint8Array(await derive("access",next)))});
    },
    async putFile(meta: NonNullable<Entry["attachment"]>,blob:Blob) {
      const file=hex(new Uint8Array(await derive("file:"+meta.hash)));
      for (let part=0;part*chunkSize<blob.size;part++) {
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const bytes=await blob.slice(part*chunkSize,(part+1)*chunkSize).arrayBuffer();
        const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:binding(file,part)},key,bytes);
        const packet=new Uint8Array(12+cipher.byteLength);
        packet.set(iv);packet.set(new Uint8Array(cipher),12);
        await call("attach",{file,part,payload:encode(packet)});
      }
    },
    async getFile(meta:NonNullable<Entry["attachment"]>) {
      const file=hex(new Uint8Array(await derive("file:"+meta.hash)));
      const pieces:ArrayBuffer[]=[];
      for (let part=0;part*chunkSize<meta.size;part++) {
        const rows=await call("file",{file,part});
        const bytes=Uint8Array.from(atob(rows![0].payload),c=>c.charCodeAt(0));
        pieces.push(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:binding(file,part)},key,bytes.slice(12)));
      }
      return verifyFile(meta,new Blob(pieces));
    },
    async create(local: Entry[]) {
      const rows = await Promise.all(local.filter(e => e.version > 0)
        .map(e => seal({...e, version: 1})));
      await call("create", {rows});
    },
    read(id?: string): Promise<Entry[]> {
      if (id) return call("history", {id}).then(rows => Promise.all(rows!.map(unseal)));
      if (!pending) pending = pull().finally(() => { pending = undefined; });
      return pending;
    },
    async save(entry: Entry) {
      const next = {...entry, version: entry.version + 1, updated: new Date().toISOString()};
      const row = await seal(next);
      validate(next, row);
      return (await call("write", {row})) ? next : null;
    },
  };
}

export type SharedNotebook = Awaited<ReturnType<typeof connectTeam>>;
