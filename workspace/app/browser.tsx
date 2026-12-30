import { createRoot } from "react-dom/client";
import Lab from "./lab";
import { mergeSeed } from "./seed";
import { openNotebook, readNotebook } from "./browser-store";
import "./globals.css";

const root = createRoot(document.getElementById("root")!);

async function start() {
  try {
    const db = await openNotebook();
    const entries = await readNotebook(db);
    root.render(<Lab initial={mergeSeed(entries)} notebook={db} />);
  } catch {
    root.render(
      <main className="signin">
        <h1>BTP Lab</h1>
        <p>This tracker needs browser storage to open your notes. Allow site data and try again.</p>
        <a href="/">Try again</a>
      </main>,
    );
  }
}
void start();
