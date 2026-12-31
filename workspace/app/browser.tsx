import { createRoot } from "react-dom/client";
import Lab from "./lab";
import { mergeSeed } from "./seed";
import { openNotebook, readNotebook } from "./browser-store";
import { activeTeam, connectTeam, rememberTeam, takeInvite } from "./team";
import "./globals.css";

const root = createRoot(document.getElementById("root")!);
const invite = takeInvite();

function failure(message: string, local = false) {
  root.render(
    <main className="signin">
      <h1>BTP Lab</h1>
      <p role="alert">{message}</p>
      <div className="teamActions">
        <button className="btn bluebtn" onClick={() => void start()}>Retry</button>
        {local && (
          <button className="btn" onClick={() => {
            if (!invite) rememberTeam("");
            location.replace("/");
          }}>{invite ? "Cancel" : "Return to local copy"}</button>
        )}
      </div>
    </main>,
  );
}

async function start() {
  let key = "";
  try {
    const current = activeTeam();
    key = invite || current;
    if (invite && invite !== current) {
      if (invite === "invalid") return failure("This team link is incomplete. Ask for a fresh copy.", true);
      root.render(
        <main className="signin">
          <h1>Join the team workspace?</h1>
          <p>Changes you make here will be visible to everyone with this link.
            Your existing browser notes stay separate and won’t be uploaded.</p>
          {current && <p>This replaces the team link saved on this device. Keep a copy of the previous link first.</p>}
          <div className="teamActions">
            <button className="btn" onClick={() => location.replace("/")}>Cancel</button>
            <button className="btn bluebtn" onClick={() => void load(key)}>Join workspace</button>
          </div>
        </main>,
      );
      return;
    }
    await load(key);
  } catch {
    failure("Allow site storage in this browser to open the tracker.");
  }
}

async function load(key: string, inviting = false):Promise<void> {
  root.render(<main className="signin"><p role="status">Opening {key ? "team workspace" : "BTP Lab"}…</p></main>);
  try {
    const db = await openNotebook();
    const shared = key ? await connectTeam(key) : undefined;
    const entries = shared ? await shared.read() : await readNotebook(db);
    if (shared) {
      rememberTeam(key);
      localStorage.removeItem("btp-pending-"+key);
    }
    root.render(<Lab
      key={key||"local"}
      initial={mergeSeed(entries)} notebook={db} shared={shared} teamKey={key}
      onCreate={(created) => void load(created, true)} inviteReady={inviting}
    />);
  } catch {
    const pending=key&&localStorage.getItem("btp-pending-"+key);
    if(pending&&pending!==key&&!inviting){
      try{
        const candidate=await connectTeam(pending);
        await candidate.read();
        localStorage.removeItem("btp-pending-"+key);
        return await load(pending,true);
      }catch{}
    }
    failure(key
      ? "Couldn’t open this team. Check your connection or ask for the latest link. Keep a copy of your team link before returning to local mode."
      : "Allow browser storage to open your local notebook.", !!key);
  }
}

window.addEventListener("hashchange", () => {
  if (location.hash.startsWith("#team=")) location.reload();
});
void start();
