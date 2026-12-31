# BTP Lab

Private, one-page tracker for the Verilog B.Tech. project on fault-resilient FPGA accelerators.

- **Tasks** opens first. Choose a semester and check off tasks as you go. Open a task for guidance, dates and notes.
- **Materials** stores papers and links. Paste a URL or enter a title to add one. Open a paper to edit its notes or use Compare to select two or three references.
- **Notes** puts your writing first. Start typing and the first line becomes the title. More options includes decisions, questions, gaps and experiments. Untouched starter ideas stay collapsed.
- **Project details** contains your editable project context, mentor profile and repository.
- **More options** in the header opens prerequisites, archived items and Markdown or JSON export. Exports include current and archived entries and exclude the revision history.

## Implementation

React and TypeScript run with Vinext. The application uses a server-side D1 binding named DB. The first load merges the starter material with each signed-in user's latest entries. Saving appends a version and rejects stale edits. Archived entries remain recoverable. The database and deployment settings are separate from source control.

The proposed network sizes, fault model and tools are discussion points. The interactive bit example illustrates integer arithmetic. Real measurements belong in the experiments.

## Local checks

Use Node.js 22.13 or newer. Install the locked dependencies with npm ci. Build the Worker with npm run build and initialize an empty development database once with the migration command below. Run npm run dev to open the local tracker. Development mode uses a local preview identity in the absence of a signed-in user.

```sh
node node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_military_maximus.sql
```

The hosted tracker relies on its private Sites gateway for trusted identity. Keep the development server on loopback. A separate deployment needs an authenticated gateway that supplies identity and strips untrusted identity headers, plus its own database and schema migration.
