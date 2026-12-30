import Lab from "./lab";
import { owner, readEntries } from "./storage";
import { mergeSeed } from "./seed";
import { chatGPTSignInPath } from "./chatgpt-auth";
export const dynamic = "force-dynamic";
export default async function Home() {
  const id = await owner();
  if (!id)
    return (
      <main className="signin">
        <h1>BTP Lab</h1>
        <p>Sign in to open your private workspace.</p>
        <a href={chatGPTSignInPath("/")} target="_top">
          Sign in with ChatGPT
        </a>
      </main>
    );
  try {
    return <Lab initial={mergeSeed(await readEntries(id))} />;
  } catch {
    return (
      <main className="signin">
        <h1>Workspace unavailable</h1>
        <p>Your saved entries could not be loaded.</p>
        <a href="/">Try again</a>
      </main>
    );
  }
}
