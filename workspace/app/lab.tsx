"use client";
import {
  useState,
  useEffect,
  useRef,
  useMemo,
  type ReactNode,
  type FormEvent,
} from "react";
import {
  Upload,
  LayoutGrid,
  Moon,
  Sun,
  BookOpen,
  LibraryBig,
  Lightbulb,
  Cpu,
  FlaskConical,
  Route,
  MessageCircleQuestion,
  Download,
  Search,
  ChevronRight,
  ChevronDown,
  Plus,
  GraduationCap,
  CodeXml,
  Ellipsis,
  Users,
  Copy,
  Info,
  Check,
  CircleCheck,
  FileText,
  X,
  ExternalLink,
  GitCompare,
  History,
  Pencil,
  Archive,
  NotebookPen,
  CloudCheck,
  RotateCcw,
  FolderOpen,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";
import {
  project,
  faculty,
  scholar,
  titles,
  kinds,
  states,
  names,
  fields,
  empty,
  safeURL,
  type Section,
  type Entry,
  type Kind,
} from "./model";
import {describe,localFiles} from "./files";
import {checkRun,metrics,rtlURL} from "./research";
import {PaperCitation,AttachmentButton,Backup,ImportPanel,Results} from "./panels";
import { seed } from "./seed";
import { connectTeam, newTeamKey, rememberTeam, teamURL, type SharedNotebook } from "./team";
import { readNotebook, saveToNotebook } from "./browser-store";

async function readServer(id?: string): Promise<Entry[]> {
  const path = id ? "/api/entries?id=" + encodeURIComponent(id) : "/api/entries";
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw Error("Could not load entries.");
  return response.json();
}

async function saveToServer(entry: Entry): Promise<Entry | null> {
  const response = await fetch("/api/entries", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-btp-write": "1" },
    body: JSON.stringify(entry),
  });
  if (response.status === 409) return null;
  if (!response.ok) throw Error(((await response.json()) as { error?: string }).error || "Could not save.");
  return response.json();
}

const icons: Record<Section, LucideIcon> = {
  overview: LayoutGrid,
  note: NotebookPen,
  context: FileText,
  lesson: BookOpen,
  paper: LibraryBig,
  gap: Lightbulb,
  decision: Cpu,
  experiment: FlaskConical,
  milestone: Route,
  question: MessageCircleQuestion,
};
const team = [
  { name: "Amritanshu Kumar Shandilya", roll: "24uec028", initials: "AS" },
  { name: "Harsh Motwani", roll: "24uec041", initials: "HM" },
];

function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("btp-theme") === "light";
      document.documentElement.dataset.theme = saved ? "light" : "dark";
      setLight(saved);
    } catch {
      // The default theme works when browser storage is restricted.
    }
  }, []);

  function toggle() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setLight(!light);
    try {
      localStorage.setItem("btp-theme", theme);
    } catch {
      // Keep the selected theme for this session.
    }
  }

  const label = light ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button className="themeToggle" aria-label={label} title={label} onClick={toggle}>
      {light ? <Moon size={19} /> : <Sun size={20} />}
    </button>
  );
}

const views = [
  { name: "Tasks", kind: "milestone", icon: ClipboardList },
  { name: "Materials", kind: "paper", icon: FolderOpen },
  { name: "Experiments", kind: "experiment", icon: FlaskConical },
  { name: "Notes", kind: "note", icon: NotebookPen },
] as const;
type View = (typeof views)[number]["kind"];

const semesterOptions = ["Semester 6", "Semester 7"];
const repo =
  "https://github.com/shandi1ya/Fault-Resilient-Deep-Learning-Accelerators-on-FPGA";
const tone = (s: string) =>
  [
    "Decided",
    "Completed",
    "Resolved",
    "Analyzed",
    "Supported",
    "Reviewed",
  ].includes(s)
    ? "green"
    : [
          "Reading",
          "In progress",
          "Running",
          "Investigating",
          "Discussing",
          "Evaluating",
        ].includes(s)
      ? "blue"
      : ["Revisit", "Blocked", "Open"].includes(s)
        ? "orange"
        : "gray";
type Popup =
  | "import"
  | "share"
  | "project"
  | "search"
  | "mentor"
  | "detail"
  | "edit"
  | "compare"
  | "history"
  | "export"
  | "archive"
  | "menu"
  | "guide"
  | "none";
const searchString = (e: Entry) =>
  [e.title, e.status, ...Object.values(e.fields)].join(" ").toLowerCase();
const fmt = (v: string, time = false) =>
  new Date(v).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
function summary(e: Entry) {
  const f = e.fields;
  return [
    f.authors
      ? f.authors.split(",")[0] + (f.authors.includes(",") ? " et al." : "")
      : "",
    f.year,
  ]
    .filter(Boolean)
    .join(" · ");
}
function Pill({ status }: { status: string }) {
  return <span className={"pill " + tone(status)}>{status}</span>;
}
function Select({
  value,
  options,
  onChange,
  label,
}: {
  value: string;
  options: string[];
  onChange: (s: string) => void;
  label: string;
}) {
  return (
    <div className="select">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={15} />
    </div>
  );
}
function Modal({
  title,
  children,
  close,
  wide = false,
  sub = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  sub?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    // Native dialogs focus the close button before React's autoFocus can run.
    // Keep closed optional fields out of the initial typing path.
    d.querySelector<HTMLElement>(
      ".editor > .field input, .editor > .field textarea, .searchbox input",
    )?.focus({ preventScroll: true });
    const prior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = prior;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={(wide ? "wide " : "") + (sub ? "compact" : "")}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = ref.current!.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <header className="dialoghead">
        <h2>{title}</h2>
        <button className="iconbtn" aria-label="Close dialog" onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function Source({ url, children }: { url: string; children: ReactNode }) {
  return safeURL(url) ? (
    <a
      className="source"
      href={safeURL(url)}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ExternalLink size={15} />
    </a>
  ) : null;
}
function BitLab() {
  const [bit, setBit] = useState<number | null>(2);
  const [rival, setRival] = useState(10);
  const out = bit === null ? 13 : ((13 ^ (1 << bit)) << 24) >> 24;
  return (
    <section className="bitlab">
      <h3>Try a single bit flip</h3>
      <p>
        The score for digit 7 starts at 13. Toggle one bit in this signed byte
        to see if digit 1 takes the lead.
      </p>
      <div className="bits">
        {Array.from({ length: 8 }, (_, i) => 7 - i).map((i) => (
          <button
            type="button"
            key={i}
            aria-label={"Flip bit " + i}
            aria-pressed={i === bit}
            onClick={() => setBit(bit === i ? null : i)}
          >
            <small>{i}</small>
            <strong>{(out >> i) & 1}</strong>
          </button>
        ))}
      </div>
      <div className="inline">
        <label>
          Score for digit 1{" "}
          <input
            type="range"
            min={0}
            max={12}
            value={rival}
            onChange={(e) => setRival(+e.target.value)}
          />{" "}
          <b>{rival}</b>
        </label>
        <button
          className="link"
          onClick={() => {
            setBit(null);
            setRival(10);
          }}
        >
          Reset
        </button>
      </div>
      <p className="result">
        Score for 7 is <b>{out}</b>.{" "}
        {out === rival
          ? "The scores tie."
          : out > rival
            ? "Digit 7 still wins."
            : "The prediction changes to digit 1."}
      </p>
    </section>
  );
}
function download(entries: Entry[], md: boolean) {
  const data = md
    ? "# " +
      project +
      "\n\n" +
      kinds
        .map(
          (kind) =>
            "## " +
            titles[kind] +
            "\n\n" +
            entries
              .filter((x) => x.kind === kind)
              .map(
                (e) =>
                  "### " +
                  e.title +
                  (e.archived ? " (archived)" : "") +
                  "\n\n" +
                  e.status +
                  "\n\n" +
                  fields[kind]
                    .map(([k, name]) =>
                      e.fields[k]
                        ? "**" +
                          name +
                          "**\n\n" +
                          (k === "related"
                            ? entries.find((x) => x.id === e.fields[k])
                                ?.title || e.fields[k]
                            : e.fields[k])
                        : "",
                    )
                    .filter(Boolean)
                    .join("\n\n"),
              )
              .join("\n\n"),
        )
        .join("\n\n")
    : JSON.stringify({ project, entries }, null, 2);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: md ? "text/markdown" : "application/json" }),
  );
  a.download =
    "BTP-Lab-" + new Date().toISOString().slice(0, 10) + (md ? ".md" : ".json");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Lab({ initial, notebook, shared, teamKey, onCreate, inviteReady }: {
  initial: Entry[];
  notebook?: IDBDatabase;
  shared?: SharedNotebook;
  teamKey?: string;
  onCreate?: (key: string) => void;
  inviteReady?: boolean;
}) {
  const [file,setFile]=useState<File>();
  const [filter,setFilter]=useState("All");
  const files=shared||localFiles;
  const [online, setOnline] = useState(true);
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState(false);
  const read = (key?: string) => shared ? shared.read(key) : notebook ? readNotebook(notebook, key) : readServer(key);
  const [entries, setEntries] = useState(initial),
    [popup, setPopup] = useState<Popup>(inviteReady ? "share" : "none");
  const [semester, setSemester] = useState(semesterOptions[0]);
  const [view, setView] = useState<View>("milestone");
  const [compare, setCompare] = useState(false);
  useEffect(() => {
    try {
      const last = localStorage.getItem("btp-semester");
      if (last && semesterOptions.includes(last)) setSemester(last);
    } catch {}
  }, []);
  function selectSemester(value: string) {
    setSemester(value);
    try { localStorage.setItem("btp-semester", value); } catch {}
  }
  function switchView(next: View) {
    setView(next);
    setCompare(false);
    setChosen([]);
  }
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string[]>([]),
    [id, setId] = useState(""),
    [draft, setDraft] = useState(empty("paper")),
    [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [history, setHistory] = useState<Entry[] | null>(null);
  const [confirm, setConfirm] = useState<"archive" | "discard" | "cancel" | "">(
    "",
  );
  const menuRef = useRef<HTMLDivElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const active = useMemo(() => entries.filter((e) => !e.archived), [entries]);
  const group = (k: Kind) => active.filter((e) => e.kind === k);
  const item = entries.find((e) => e.id === id);
  const milestones = group("milestone"),
    papers = group("paper"),
    questions = group("question").filter((e) => e.status !== "Resolved");
  const selected = chosen
    .map((c) => papers.find((e) => e.id === c))
    .filter((v): v is Entry => !!v);
  const tell = (s: string) => {
    clearTimeout(timer.current);
    setToast(s);
    timer.current = setTimeout(() => setToast(""), 2750);
  };
  function open(p: Popup) {
    setPopup(p);
    setError("");
    setConfirm("");
    if (p === "search") setQuery("");
    if (p === "share") {
      setCopied(false);
      setManualLink(false);
    }
  }
  function close() {
    if (saving) return;
    if (dirty && popup === "edit") {
      setConfirm("discard");
      return;
    }
    open("none");
  }
  function detail(e: Entry) {
    setId(e.id);
    open("detail");
  }
  function startEdit(e: Entry) {
    setId(e.id);
    setFile(undefined);
    setDraft({ ...e, fields: { ...e.fields } });
    setDirty(false);
    open("edit");
  }
  function create(k: Kind) {
    const d = empty(k);
    if (k === "milestone") d.fields.semester = semester;
    startEdit(d);
  }
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (popup === "menu" && !menuRef.current?.contains(e.target as Node))
        open("none");
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (popup === "menu") open("none");
      }
      if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (popup === "none" || popup === "menu") open("search");
      }
    }
    function unload(e: BeforeUnloadEvent) {
      if (dirty || saving) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("beforeunload", unload);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("beforeunload", unload);
    };
  }, [popup, dirty, saving]);
  async function refresh() {
    try {
      const fresh = await read();
      setOnline(true);
      if (!fresh.length) return;
      setEntries((old) => {
        const merged = new Map(old.map((e) => [e.id, e]));
        for (const e of fresh)
          if ((merged.get(e.id)?.version || 0) < e.version)
            merged.set(e.id, e);
        return Array.from(merged.values());
      });
    } catch {
      if (shared) setOnline(false);
    }
  }
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const interval = shared ? window.setInterval(sync, 5000) : undefined;
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [shared]);

  async function createWorkspace() {
    if (!notebook || shared || saving || !onCreate) return;
    setSaving(true);
    setError("");
    try {
      const key = newTeamKey();
      const connection = await connectTeam(key);
      const local=await readNotebook(notebook);
      await connection.create(local);
      const uploaded=new Set<string>();
      for(const {attachment:a} of local) if(a&&!uploaded.has(a.hash)){
        await connection.putFile(a,await localFiles.getFile(a));
        uploaded.add(a.hash);
      }
      rememberTeam(key);
      onCreate(key);
    } catch (err) {
      setError("Couldn’t create the team workspace. Your local copy is unchanged. " +
        (err instanceof Error ? err.message : "Try again."));
      setSaving(false);
    }
  }

  async function replaceLink(){
    if(!shared||!teamKey||!onCreate||saving)return;
    setSaving(true);setError("");
    const access=newTeamKey();
    const key=access+"."+teamKey.split(".").pop();
    try{
      localStorage.setItem("btp-pending-"+teamKey,key);
      await shared.rotate(access);
      rememberTeam(key);
      localStorage.removeItem("btp-pending-"+teamKey);
      onCreate(key);
    }catch{
      setError("Could not confirm replacement. Reload to check the active team link.");
      setSaving(false);
    }
  }

  async function applyBatch(batch:Entry[],blobs:Map<string,Blob>){
    if(!notebook||saving)return;
    setSaving(true);
    const uploaded=new Set<string>();
    let count=0;
    try{
      for(const e of batch){
        const a=e.attachment;
        if(a&&!uploaded.has(a.hash)){
          const file=blobs.get(a.hash);
          if(!file)throw Error("Attachment missing.");
          await files.putFile(a,file);uploaded.add(a.hash);
        }
        const row={...e,id:e.id||crypto.randomUUID()};
        const result=shared?await shared.save(row):await saveToNotebook(notebook,row);
        if(!result)throw Error("A newer entry exists. Review before retrying.");
        count++;
        setEntries(old=>old.some(x=>x.id===result.id)
          ?old.map(x=>x.id===result.id&&x.version<=result.version?result:x)
          :[...old,result]);
      }
      open("none");tell(count+(count===1?" entry saved":" entries saved"));
    }catch(err){
      await refresh();
      throw Error(count+" of "+batch.length+" saved. "+(err instanceof Error?err.message:"Please retry."));
    }finally{setSaving(false)}
  }
  async function copyInvite() {
    if (!teamKey) return;
    try {
      await navigator.clipboard.writeText(teamURL(teamKey));
      setCopied(true);
    } catch {
      setCopied(false);
      setManualLink(true);
    }
  }
  async function save(next: Entry, keep = false) {
    if (saving) return;
    setSaving(true);
    setError("");
    const first = !next.id;
    const update = {
      ...next,
      id: next.id || crypto.randomUUID(),
      title: next.title.trim(),
    };
    if (first) setDraft(update);
    try {
      if(update.kind==="experiment")checkRun(update.fields);
      if(update.kind==="paper"&&popup==="edit"&&file){
        update.attachment=await describe(file,"paper");
        await files.putFile(update.attachment,file);
      }
      const data = shared ? await shared.save(update) : notebook
        ? await saveToNotebook(notebook, update)
        : await saveToServer(update);
      if (!data) {
        await refresh();
        throw Error("A newer revision exists. Copy any unsaved text, then reopen the latest entry.");
      }
      setOnline(true);
      setEntries((arr) =>
        arr.some((v) => v.id === data.id)
          ? arr.map((v) => (v.id === data.id && v.version <= data.version ? data : v))
          : [...arr, data],
      );
      setId(data.id);
      setDirty(false);
      if (data.archived) setChosen((old) => old.filter((v) => v !== data.id));
      if (data.kind === "milestone") selectSemester(data.fields.semester);
      if (first && data.kind === "paper") {setFilter("All");switchView("paper");}
      if (first && data.kind === "experiment") switchView("experiment");
      if (first && logKinds.includes(data.kind)) switchView("note");
      if (keep && !data.archived && data.kind !== "context") open("detail");
      else open("none");
      tell(
        data.archived
          ? "Entry archived"
          : first
            ? "Entry created"
            : "Changes saved",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  function toggle(e: Entry) {
    const status = e.status === "Completed" ? "Planned" : "Completed";
    void save({ ...e, status });
  }
  async function versions(e: Entry) {
    setId(e.id);
    setHistory(null);
    open("history");
    try {
      const list = await read(e.id);
      const start = seed.find((s) => s.id === e.id);
      if (start) list.push(start);
      setHistory(list);
    } catch {
      setError("Could not load history. Reopen the entry to try again.");
    }
  }
  function milestoneRow(e: Entry) {
    return (
      <div
        key={e.id}
        className={
          "mileRow summary " + (e.status === "Completed" ? "finished" : "")
        }
      >
        <button
          disabled={saving}
          className={"check " + (e.status === "In progress" ? "doing" : "")}
          aria-label={
            (e.status === "Completed" ? "Reopen " : "Complete ") + e.title
          }
          aria-pressed={e.status === "Completed"}
          onClick={() => toggle(e)}
        >
          {e.status === "Completed" ? (
            <Check strokeWidth={3} size={14} />
          ) : null}
        </button>
        <button className="mileText" onClick={() => detail(e)}>
          <span>
            {e.title}
            {e.fields.date && <small>{fmt(e.fields.date)}</small>}
          </span>
          {(e.status === "In progress" || e.status === "Blocked") &&
            <Pill status={e.status} />}
          <ChevronRight className="rowchev" size={16} />
        </button>
      </div>
    );
  }
  function Row({ e, short = false }: { e: Entry; short?: boolean }) {
    const I = e.kind === "paper" ? FileText : icons[e.kind],
      isPaper = e.kind === "paper";
    return (
      <div className={"itemrow " + (short ? "short" : "")}>
        {isPaper && compare && popup !== "archive" && (
          <input
            type="checkbox"
            aria-label={"Compare " + e.title}
            checked={chosen.includes(e.id)}
            onChange={() =>
              setChosen((prev) =>
                prev.includes(e.id)
                  ? prev.filter((v) => v !== e.id)
                  : [...prev, e.id],
              )
            }
            disabled={selected.length >= 3 && !chosen.includes(e.id)}
          />
        )}
        <button className="itembtn" onClick={() => detail(e)}>
          <span className={"tile " + e.kind}>
            <I size={19} />
          </span>
          <span className="itemcopy">
            <span>{e.title}</span>
            <small>
              {isPaper
                ? [summary(e),e.status,e.attachment?"PDF":""].filter(Boolean).join(" · ")
                : short
                  ? e.kind === "note" ? fmt(e.updated) : names[e.kind] + " · " + e.status
                  : ""}
            </small>
          </span>
          {!short && <Pill status={e.status} />}
          {(!isPaper || !short || !safeURL(e.fields.url)) && (
            <ChevronRight size={16} className="rowchev" />
          )}
        </button>
        {isPaper && short && safeURL(e.fields.url) && (
          <a className="iconbtn" href={safeURL(e.fields.url)} title="Open source"
            aria-label={"Open source for " + e.title} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={17} />
          </a>
        )}
      </div>
    );
  }
  const ordered = (es: Entry[]) =>
    [...es].sort((a, b) => b.updated.localeCompare(a.updated));

  const context = group("context")[0];
  const logKinds: Kind[] = [
    "note",
    "question",
    "decision",
    "gap",
  ];
  const logs = ordered(active.filter((e) => logKinds.includes(e.kind)));
  const personal = logs.filter((e) => e.version > 0);
  const suggestions = logs.filter((e) => !e.version);
  const tasks = milestones.filter((e) => e.fields.semester === semester);
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const editableLog = logKinds.includes(draft.kind);
  function editor() {
    function change(update: Partial<Entry>) {
      setDraft((old) => ({ ...old, ...update }));
      setDirty(true);
    }
    function updateField(k: string, v: string) {
      change({ fields: { ...draft.fields, [k]: v } });
    }
    function submit(ev: FormEvent) {
      ev.preventDefault();
      if (draft.kind === "context" && !draft.fields.notes.trim())
        return setError("Write a short summary before saving.");
      const url = draft.fields.url?.trim();
      if (url && !safeURL(url)) return setError("Use an http or https link.");
      let title = draft.title.trim();
      if (!title && draft.kind === "note") {
        title = draft.fields.notes?.trim().split("\n")[0].slice(0, 85) || "";
        if (!title) return setError("Write a note or give it a title.");
      }
      if (!title && draft.kind === "paper") {
        if (!url&&!file) return setError("Attach a PDF, paste a link or enter a title.");
        title = file?file.name.replace(/\.pdf$/i,""):new URL(url!).hostname.replace(/^www\./, "");
      }
      if (!title) return setError("Add a title to save this entry.");
      void save({ ...draft, title }, false);
    }
    return (
      <form onSubmit={submit}>
        <div className="pad editor">
          {(() => {
            const titleField = (
              <label className="field">
                {draft.kind === "question" ? "Question" : draft.kind === "milestone" ? "Task" :
                  draft.kind === "paper" || draft.kind === "note" ? "Title (optional)" : "Title"}
                <input
                  required={draft.kind !== "note" && draft.kind !== "paper"}
                  value={draft.title}
                  maxLength={360}
                  onChange={(e) => change({ title: e.target.value })}
                  placeholder={
                    draft.kind === "question"
                      ? "What do you need to clarify?"
                      : draft.kind === "milestone" ? "What needs to be done?"
                      : draft.kind === "paper" ? "Paper or resource name"
                      : draft.kind === "note" ? "Defaults to the first line"
                      : "Give this entry a clear title"
                  }
                />
              </label>
            );
            const statusField = draft.kind !== "context" && draft.kind !== "note" && (
              <label className="field">
                Status
                <Select
                  label="Status"
                  value={draft.status}
                  options={states[draft.kind]}
                  onChange={(s) => change({ status: s })}
                />
              </label>
            );
            const pick = {
              milestone: draft.id ? ["semester", "date", "notes"] : [],
              paper: ["url","finding","limit"],
              context: ["notes"],
              note: ["notes"],
              question: ["notes", "answer"],
              gap: ["notes"],
              experiment: ["date","commit","rtl","results"],
              decision: ["choice", "notes"],
              lesson: ["notes"],
            }[draft.kind];
            const plain = (key: string) => pick.includes(key);
            const renderField = ([
              key,
              label,
              hint,
              type,
            ]: (typeof fields.paper)[number]) => {
              const v = draft.fields[key] ?? "";
              return (
                <label key={key} className="field">
                  {label}
                  {type === "long" ? (
                    <textarea
                      placeholder={hint}
                      maxLength={18000}
                      rows={key === "notes" ? 5 : 3}
                      value={v}
                      onChange={(e) => updateField(key, e.target.value)}
                    />
                  ) : type === "link" ? (
                    <div className="select">
                      <select
                        value={v}
                        onChange={(e) => updateField(key, e.target.value)}
                      >
                        <option value="">{hint}</option>
                        {kinds.map((k) => (
                          <optgroup key={k} label={titles[k]}>
                            {entries
                              .filter(
                                (entry) =>
                                  entry.kind === k &&
                                  entry.id !== id &&
                                  (!entry.archived || entry.id === v),
                              )
                              .map((entry) => (
                                <option key={entry.id} value={entry.id}>
                                  {entry.title}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </select>
                      <ChevronDown size={16} />
                    </div>
                  ) : Array.isArray(type) ? (
                    <Select
                      label={label}
                      options={type}
                      value={v}
                      onChange={(val) => updateField(key, val)}
                    />
                  ) : (
                    <input
                      type={type || "text"}
                      placeholder={hint}
                      maxLength={18000}
                      value={v}
                      onChange={(e) => updateField(key, e.target.value)}
                    />
                  )}
                </label>
              );
            };
            const rest = fields[draft.kind].filter(([key]) => !plain(key)&&!(draft.kind==="experiment"&&metrics.some(([k])=>k===key)));
            return (
              <>
                {draft.kind !== "context" && draft.kind !== "note" &&
                  draft.kind !== "paper" && titleField}
                {draft.kind==="paper"&&<>
                  {notebook&&<div className="inline attach">
                    <label className="filePick"><Upload/> {file?.name||draft.attachment?.name||"Attach PDF · up to 12 MB"}
                      <input type="file" accept=".pdf,application/pdf" disabled={saving} onChange={ev=>{
                        const chosen=ev.target.files?.[0];ev.target.value="";
                        if(chosen){setFile(chosen);setDirty(true);setError("");}
                      }}/>
                    </label>
                    {(file||draft.attachment)&&<button className="link" type="button" onClick={()=>{
                      if(file)setFile(undefined);else change({attachment:undefined});
                    }}>{file?"Clear":"Remove PDF"}</button>}
                  </div>}
                  {titleField}
                </>}
                {(draft.id||draft.kind==="paper"||draft.kind==="experiment")&&statusField}
                {draft.kind==="experiment"&&<div className="measurements">{metrics.map(renderField)}</div>}
                {pick.map((key) =>
                  renderField(fields[draft.kind].find((f) => f[0] === key)!),
                )}

                {rest.length > 0 && (
                  <details className="additional">
                    <summary>{draft.kind==="paper"?"Authors, citation details & notes":"More options"}</summary>
                    {draft.kind === "note" && titleField}
                    {!draft.id && editableLog && (
                      <label className="field">
                        Type
                        <Select
                          label="Type"
                          value={names[draft.kind]}
                          options={logKinds.map((k) => names[k])}
                          onChange={(n) => {
                            const kind = logKinds.find((k) => names[k] === n)!;
                            const entry = empty(kind);
                            setDraft({
                              ...entry,
                              title: draft.title,
                              fields: {
                                ...entry.fields,
                                ...Object.fromEntries(Object.entries(draft.fields).filter(([key]) =>
                                  fields[kind].some(([name]) => name === key))),
                                notes: draft.fields.notes || "",
                                url: draft.fields.url || "",
                                related: draft.fields.related || "",
                              },
                            });
                            setDirty(true);
                          }}
                        />
                      </label>
                    )}
                    {!draft.id&&draft.kind!=="paper"&&draft.kind!=="experiment"&&statusField}
                    {rest.map(renderField)}
                  </details>
                )}
              </>
            );
          })()}
        </div>
        <div className="actions">
          {error && <div role="alert">{error}</div>}
          {draft.kind === "context" &&
            item &&
            confirm !== "discard" &&
            !dirty && (
              <button
                type="button"
                className="link historylink"
                onClick={() => versions(item)}
              >
                <History size={16} />
                History
              </button>
            )}
          {confirm === "discard" ? (
            <>
              <span>Discard unsaved changes?</span>
              <button
                type="button"
                className="btn"
                onClick={() => setConfirm("")}
              >
                Keep editing
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={() => {
                  setDirty(false);
                  open("none");
                }}
              >
                Discard
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="btn bluebtn" disabled={saving}>
                {saving ? "Saving…" : id ? "Save changes" : "Save"}
              </button>
            </>
          )}
        </div>
      </form>
    );
  }
  function renderValue(e: Entry, k: string) {
    const v = e.fields[k];
    if (!v) return <span className="muted">—</span>;
    if (k === "url")
      return (
        <Source url={v}>
          {e.kind === "paper" ? "Open material" : "Open source"}
        </Source>
      );
    if(k==="rtl"&&rtlURL(v,e.fields.commit))return <Source url={rtlURL(v,e.fields.commit)}>{v} on GitHub</Source>;
    if(k==="commit"&&/^[a-f0-9]{7,40}$/i.test(v))return <Source url={repo+"/commit/"+v}>View {v.slice(0,8)} on GitHub</Source>;
    if (k === "date") return fmt(v);
    if (k === "related") {
      const x = entries.find((en) => en.id === v);
      return x ? (
        <button className="link" onClick={() => detail(x)}>
          {x.title}
        </button>
      ) : (
        "Unavailable"
      );
    }
    return v;
  }
  function details(e: Entry) {
    const f = e.fields,
      linkers = active.filter((v) => v.fields.related === e.id);
    const end = (
      {
        lesson: "Completed",
        paper: "Reviewed",
        question: "Resolved",
        milestone: "Completed",
      } as Partial<Record<Kind, string>>
    )[e.kind];
    return (
      <>
        <div className="pad detail">
          <div className="inline">
            <Pill status={e.archived ? "Archived" : e.status} />
            <span>
              {e.version ? "Saved " + fmt(e.updated, true) : "Starter entry"}
            </span>
          </div>
          <h2>{e.title}</h2>
          {e.attachment&&<AttachmentButton read={files.getFile} meta={e.attachment}/>}
          {e.id === "milestone-2" && (
            <button className="link" onClick={() => open("guide")}>
              <BookOpen size={16} />
              Review prerequisites
            </button>
          )}
          {e.kind === "paper" && (
            <>
              <p className="citation">
                {[f.authors, f.venue, f.year].filter(Boolean).join(" · ")}
              </p>
              {f.url && renderValue(e, "url")}
              <PaperCitation entry={e}/>
            </>
          )}
          {fields[e.kind].map(([key, label]) => {
            if (
              e.kind === "paper" &&
              ["authors", "venue", "year", "url"].includes(key)
            )
              return null;
            if (e.kind === "lesson" && key === "answer" && f.answer)
              return (
                <details key={key}>
                  <summary>Show suggested answer</summary>
                  <p>{f.answer}</p>
                </details>
              );
            if (!f[key] && key !== "notes") return null;
            return (
              <div key={key} className="block">
                <h3>{label}</h3>
                {f[key] ? (
                  <div>{renderValue(e, key)}</div>
                ) : (
                  <button className="link" onClick={() => editNotes(e)}>
                    <NotebookPen size={16} />
                    Add notes
                  </button>
                )}
              </div>
            );
          })}
          {e.id === "faults" && <BitLab />}
          {linkers.length > 0 && (
            <div className="block">
              <h3>Referenced by</h3>
              {linkers.map((x) => (
                <button key={x.id} className="ref" onClick={() => detail(x)}>
                  {x.title}
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
          )}
          <div className="inline detailtools">
            <button className="link" onClick={() => versions(e)}>
              <History size={16} />
              Revision history
            </button>
            {!e.archived && e.kind !== "context" && (
              <button className="link" onClick={() => setConfirm("archive")}>
                <Archive size={16} />
                Archive
              </button>
            )}
          </div>
        </div>
        <div className="actions">
          {error && <div role="alert">{error}</div>}
          {confirm === "archive" ? (
            <>
              <span>Move this entry to the archive?</span>
              <button className="btn" onClick={() => setConfirm("")}>
                Cancel
              </button>
              <button
                className="btn danger"
                disabled={saving}
                onClick={() => save({ ...e, archived: true })}
              >
                Archive entry
              </button>
            </>
          ) : e.archived ? (
            <button
              className="btn bluebtn"
              disabled={saving}
              onClick={() => save({ ...e, archived: false }, true)}
            >
              Restore entry
            </button>
          ) : (
            <>
              {end && (
                <button
                  className="btn"
                  disabled={saving}
                  onClick={() =>
                    save(
                      {
                        ...e,
                        status: e.status === end ? states[e.kind][0] : end,
                      },
                      true,
                    )
                  }
                >
                  {e.status === end ? <RotateCcw /> : <Check />}
                  {e.status === end ? "Reopen" : "Mark " + end.toLowerCase()}
                </button>
              )}
              <button className="btn bluebtn" onClick={() => startEdit(e)}>
                <Pencil />
                Edit {names[e.kind].toLowerCase()}
              </button>
            </>
          )}
        </div>
      </>
    );
  }
  function editNotes(e: Entry) {
    startEdit(e);
    requestAnimationFrame(() => {
      const note = document.querySelector<HTMLTextAreaElement>(
        'dialog textarea[rows="5"]',
      );
      note?.focus();
      note?.scrollIntoView({ block: "center" });
    });
  }
  const dialogTitle =
    popup === "edit"
      ? !id && draft.kind === "milestone" ? "Add task · " + draft.fields.semester
        : (id ? "Edit " : "New ") + names[draft.kind].toLowerCase()
      : popup === "detail" && item
        ? names[item.kind]
        : (
            {
              share: "Team workspace",
              project: "Project details",
              mentor: "Faculty mentor",
              search: "Search workspace",
              export: "Backup & restore",
              import: "Upload results",
              compare: "Compare materials",
              history: "Revision history",
              archive: "Archived entries",
              guide: "Prerequisites",
            } as Record<string, string>
          )[popup];
  function dialogBody() {
    if (popup === "search") {
      const found = active.filter((e) =>
        searchString(e).includes(query.toLowerCase().trim()),
      );
      return (
        <div className="pad">
          <label className="searchbox">
            <Search />
            <input
              placeholder="Search titles, questions and notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <h3 className="pretitle">
            {query ? found.length + " matching entries" : "Entries"}
          </h3>
          {!found.length && <p className="muted">Try another title or keyword.</p>}
          {ordered(found).map((e) => {
            const I = icons[e.kind];
            return (
              <button
                className="searchhit"
                key={e.id}
                onClick={() => detail(e)}
              >
                <I />
                <span>
                  {e.title}
                  <small>{names[e.kind]}</small>
                </span>
              </button>
            );
          })}
        </div>
      );
    }
    if (popup === "share") {
      return (
        <div className="pad detail sharePanel">
          {shared && teamKey ? (
            <>
              <h3>{online ? "Team sync is on" : "Reconnecting to your team…"}</h3>
              <p>Send this private link to Harsh once. Open it on another device to see the same tasks, materials, notes and project details.</p>
              <p className="muted">Anyone with the link can read and edit this workspace. Keep a private copy and never post it on GitHub.</p>
              <button className="btn bluebtn" onClick={copyInvite}>
                {copied ? <Check /> : <Copy />}{copied ? "Link copied" : "Copy team link"}
              </button>
              <button className="btn" aria-expanded={manualLink} onClick={() => setManualLink(show => !show)}>
                {manualLink ? "Hide private link" : "Show private link"}
              </button>
              {manualLink && (
                <label className="field">Select and copy the private link
                  <input readOnly value={teamURL(teamKey)} onFocus={e => e.target.select()} />
                </label>
              )}
              <details>
                <summary>Replace private link</summary>
                <p>The old link will stop working on every other device. Send the new link to Harsh. Previously downloaded copies stay on those devices.</p>
                <button className="btn danger" disabled={saving||!online} onClick={replaceLink}>{saving?"Replacing…":"Revoke old link and create new one"}</button>
              </details>
              <details>
                <summary>Leave on this device</summary>
                <p>Save your link first. Leaving reopens your separate local copy. Other team members keep access.</p>
                <button className="btn" disabled={saving} onClick={() => { rememberTeam(""); location.reload(); }}>
                  Return to local copy
                </button>
              </details>
            </>
          ) : (
            <>
              <h3>Work together on both PCs</h3>
              <p>Create a shared copy of this tracker, including current and archived entries. Earlier revisions stay in your local copy.</p>
              <button className="btn bluebtn" onClick={createWorkspace} disabled={saving}>
                <Users />{saving ? "Creating…" : "Create team workspace"}
              </button>
              <p className="muted">Already have an invite? Open that link instead. You only need one workspace for both people.</p>
            </>
          )}
          {error && <div role="alert">{error}</div>}
        </div>
      );
    }
    if (popup === "project")
      return (
        <div className="pad detail">
          <h3>Project context</h3>
          <p className="brief">{context?.fields.notes}</p>
          {context && (
            <button className="link" onClick={() => startEdit(context)}>
              <Pencil size={15} /> Edit context
            </button>
          )}
          <div className="block">
            <h3>Faculty mentor</h3>
            <button className="link" onClick={() => open("mentor")}>
              <GraduationCap size={17} /> Prof. Kusum Lata <ChevronRight size={15} />
            </button>
          </div>
          <div className="block">
            <h3>Implementation</h3>
            Verilog · FPGA · Semesters 6 &amp; 7
          </div>
          <div className="sourcelinks">
            <button className="link" onClick={() => open("guide")}>
              <BookOpen size={16} /> Prerequisites
            </button>
            <Source url={repo}>GitHub repo</Source>
          </div>
        </div>
      );
    if (popup === "mentor")
      return (
        <div className="pad detail">
          <h2>Prof. Kusum Lata</h2>
          <p className="citation">
            Electronics and Communication Engineering · LNMIIT Jaipur
          </p>
          <div className="sourcelinks">
            <Source url={faculty}>Faculty profile</Source>
            <Source url={scholar}>Google Scholar</Source>
          </div>
          <div className="block">
            <h3>FPGA research at LNMIIT</h3>Her LNMIIT profile lists FPGA
            design, design for testability and deep learning hardware. A 2023–24
            project studied CNN accelerator resilience to hardware Trojans. A
            malicious circuit modification and a transient bit flip require
            different tests.
          </div>
          <div className="block">
            <h3>From a trained model to a board</h3>Her team’s 2025 paper
            describes INT8 inference on the Kria KV260 with Vitis AI. Use Figure
            2 to trace what runs on the host and on the FPGA. The board for this
            BTP is still open.
          </div>
          <div className="block">
            <Source url="https://www.sciencedirect.com/science/article/pii/S2666990025000308">
              Read the KV260 paper
            </Source>
          </div>
          <div className="block">
            <h3>Questions for the next meeting</h3>
            {questions
              .filter((q) => q.fields.group === "Faculty mentor")
              .map((q) => (
                <button className="ref" key={q.id} onClick={() => detail(q)}>
                  {q.title}
                  <ChevronRight size={16} />
                </button>
              ))}
            <button className="link" onClick={() => create("question")}>
              <Plus size={16} />
              Add a question
            </button>
          </div>
        </div>
      );
    if (popup === "guide")
      return (
        <div className="pad">
          <p>
            Review these topics before testing the baseline. Open a topic for an
            example and a self-check.
          </p>
          {group("lesson").map((e) => (
            <Row key={e.id} e={e} />
          ))}
          <button className="link pretitle" onClick={() => create("lesson")}>
            <Plus size={16} />
            Add topic
          </button>
        </div>
      );
    if(popup==="import")return <ImportPanel entries={entries} saving={saving} apply={applyBatch} manual={()=>create("experiment")}/>;
    if (popup === "edit") return editor();
    if (popup === "detail" && item) return details(item);
    if (popup === "history" && item)
      return (
        <div className="pad">
          <button className="link" onClick={() => detail(item)}>
            Back to entry
          </button>
          <h3 className="pretitle">{item.title}</h3>
          {error && <div role="alert">{error}</div>}
          {!history && !error && "Loading history…"}
          {history?.map((v) => (
            <details key={v.version}>
              <summary>
                {v.version
                  ? "Revision " + v.version + " · " + fmt(v.updated, true)
                  : "Starter version"}
                {v.version === item.version ? " · Current" : ""}
              </summary>
              <p>
                {v.title} · {v.status}
              </p>
              {v.attachment&&<AttachmentButton meta={v.attachment} read={files.getFile}/>}
              {fields[v.kind]
                .filter(([k]) => v.fields[k])
                .map(([k, l]) => (
                  <p className="pre" key={k}>
                    <b>{l}</b>
                    <br />
                    {renderValue(v, k)}
                  </p>
                ))}
              {v.version < item.version && (
                <button
                  className="btn"
                  disabled={saving}
                  onClick={() =>
                    save({ ...v, version: item.version, archived: false }, true)
                  }
                >
                  <RotateCcw />
                  Restore as new revision
                </button>
              )}
            </details>
          ))}
        </div>
      );
    if (popup === "compare")
      return (
        <div className="compare">
          <table>
            <thead>
              <tr>
                <th>Paper</th>
                {selected.map((e) => (
                  <th key={e.id}>
                    <button className="link" onClick={() => detail(e)}>
                      {e.title}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ...fields.paper.filter(([k]) => k !== "related"),
                ["status", "Reading status"],
              ].map(([k, l]) => (
                <tr key={k}>
                  <th>{l}</th>
                  {selected.map((e) => (
                    <td key={e.id}>
                      {k === "status" ? e.status : renderValue(e, k)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    if (popup === "export")
      return (
        <div className="pad detail">
          <p>
            Download a snapshot of all {entries.length} entries, including
            current notes and archived items. Earlier revisions stay in BTP Lab.
          </p>
          {notebook && !shared && <p>Changes stay in this browser. Export a backup before clearing site data or changing devices.</p>}
          {notebook&&<Backup entries={entries} read={files.getFile} saving={saving} apply={applyBatch}/>}
          <button className="export" disabled={saving} onClick={() => download(entries, true)}>
            <FileText />
            <span>
              Markdown
              <small>Readable notes organized by research section</small>
            </span>
            <Download />
          </button>
          <button className="export" onClick={() => download(entries, false)}>
            <CodeXml />
            <span>
              JSON<small>Structured data without file contents</small>
            </span>
            <Download />
          </button>
        </div>
      );
    if (popup === "archive")
      return (
        <div className="pad">
          {entries
            .filter((e) => e.archived)
            .map((e) => (
              <Row key={e.id} e={e} />
            ))}
          {!entries.some((e) => e.archived) && (
            <p className="muted">
              No archived entries. Archive an entry from its detail view to move
              it here.
            </p>
          )}
        </div>
      );
  }
  return (
    <div className="tracker">
      <header className="barline">
        <div className="topbar">
          <div className="brand">
            <a href="/">
              <img src="/favicon.svg" alt="" />
              <strong>BTP Lab</strong>
            </a>
          </div>
          <div className="right">
            <button
              className="launchsearch"
              aria-label="Search workspace"
              onClick={() => open("search")}
            >
              <Search />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            {notebook && (
              <button className="btn teamButton" onClick={() => open("share")}
                aria-label={shared ? "Team workspace" : "Share workspace"}>
                <Users size={17} />{shared ? "Team" : "Share"}
              </button>
            )}
            <ThemeToggle />
            <div ref={menuRef} className="newmenu">
              <button
                className="iconbtn more"
                aria-label="More options"
                title="More options"
                aria-expanded={popup === "menu"}
                onClick={() => open(popup === "menu" ? "none" : "menu")}
              >
                <Ellipsis size={21} />
              </button>
              {popup === "menu" && (
                <div className="menu">
                  <button onClick={() => open("guide")}><BookOpen />Prerequisites</button>
                  <button onClick={() => open("archive")}><Archive />Archive</button>
                  <button onClick={() => open("export")}><Download />Backup &amp; restore</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="art" aria-hidden="true" />
          <div className="heroText">
            <h1>{project}</h1>
            <ul className="team" aria-label="Project team">
              {team.map(({ name, roll, initials }) => (
                <li key={roll}>
                  <span aria-hidden="true" className="monogram">{initials}</span>
                  <div>
                    <strong>{name}</strong>
                    <small>{roll}</small>
                  </div>
                </li>
              ))}
            </ul>
            <button className="link projectInfo" onClick={() => open("project")}>
              <Info size={16} /> Project details
            </button>
          </div>
        </section>

        <div className="viewBar">
          <nav aria-label="Tracker views">
            {views.map(({ name, kind, icon: Icon }) => (
              <button key={kind} aria-pressed={view === kind} onClick={() => switchView(kind)}>
                <Icon size={18} />{name}
              </button>
            ))}
          </nav>
          {view==="experiment"&&notebook?<button className="btn bluebtn addCurrent" onClick={()=>open("import")} aria-label="Upload results">
            <Upload size={18}/> Upload<span>results</span></button>:<button className="btn bluebtn addCurrent"
            aria-label={"Add " + names[view].toLowerCase()}
            onClick={() => create(view)}>
            <Plus size={18} /> Add<span>{names[view].toLowerCase()}</span>
          </button>}
        </div>

        {view==="experiment"&&<Results entries={ordered(group("experiment"))} open={detail} upload={()=>notebook?open("import"):create("experiment")} manual={()=>create("experiment")}/>}
        {view === "milestone" && (
          <section className="card tasks" aria-label="Tasks">
            <div className="taskProgress">
              <Select label="Select semester" value={semester} options={semesterOptions}
                onChange={selectSemester} />
              <progress aria-label={semester + " progress"} max={tasks.length || 1} value={completed} />
              <span>{completed} of {tasks.length} done</span>
            </div>
            <div className="listpad">
              {tasks.map(milestoneRow)}
              {!tasks.length && <p className="empty">No tasks for {semester} yet.</p>}
            </div>
          </section>
        )}

        {view === "paper" && (
          <section className="card materials" aria-label="Materials">
            {papers.length > 0 && (
              <div className="inline collectionBar">
                {!compare?<Select label="Reading status" options={["All",...states.paper]} value={filter} onChange={setFilter}/>:<span>Select 2 or 3 papers</span>}
                {!compare&&<span className="reviewCount">{papers.filter(e=>e.status==="Reviewed").length} of {papers.length} reviewed</span>}
                {compare && (
                  <button disabled={selected.length < 2} className="btn bluebtn"
                    onClick={() => open("compare")}>Compare ({selected.length})</button>
                )}
                <button className="link soft" disabled={papers.length<2} onClick={() => {
                  setCompare(!compare);
                  setChosen([]);
                }}>
                  {!compare && <GitCompare size={16} />}
                  {compare ? "Cancel" : "Compare"}
                </button>
              </div>
            )}
            <div className="listpad">
              {!compare&&filter!=="All"&&papers.length>0&&!papers.some(e=>e.status===filter)&&<p className="empty">No materials with this status.</p>}
              {ordered(papers.filter(e=>compare||filter==="All"||e.status===filter)).map((e) => <Row key={e.id} e={e} short />)}
              {!papers.length && <p className="empty">Save your first paper or reference link.</p>}
            </div>
          </section>
        )}

        {view === "note" && (
          <section className="card notes" aria-label="Notes">
            <div className="listpad">
              {personal.map((e) => <Row key={e.id} e={e} short />)}
              {!personal.length && <div className="empty">
                <NotebookPen size={25} />
                <h3>No notes yet</h3>
                <p>Capture a meeting takeaway, an idea or a question.</p>
              </div>}
              {suggestions.length > 0 && (
                <details className="ideas">
                  <summary>Starter ideas and questions ({suggestions.length})</summary>
                  {suggestions.map((e) => <Row key={e.id} e={e} short />)}
                </details>
              )}
            </div>
          </section>
        )}
        {notebook && (
          <footer className="saveLocation">
            <button onClick={() => open("share")} className="syncState">
              {shared ? (
                <><i className={online ? "connected" : "offline"} />
                  {online ? "Team sync on" : "Connection lost · Retrying…"}</>
              ) : "Local copy · Share with Harsh"}
            </button>
          </footer>
        )}
      </main>
      {dialogTitle && (
        <Modal
          key={popup + (popup === "detail" ? id : "")}
          title={dialogTitle}
          close={close}
          wide={popup === "compare"||popup==="import"}
          sub={popup === "export"}
        >
          {dialogBody()}
        </Modal>
      )}
      {((error && popup === "none") || toast) && (
        <div className={"toast" + (error ? " warning" : "")} role="status">
          {error && popup === "none" ? (
            <>
              {error}
              <button onClick={() => setError("")}>
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              {notebook && !shared ? <CircleCheck size={18} /> : <CloudCheck size={18} />}
              {toast}{shared ? " for the team" : notebook ? " in this browser" : ""}
            </>
          )}
        </div>
      )}
    </div>
  );
}
