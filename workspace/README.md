# BTP Lab

Private, one-page tracker for the Verilog B.Tech. project on fault-resilient FPGA accelerators.

- **Workflow** shows one semester at a time. Use the circle to complete or reopen a task. Select a task name for its description, evidence, status and optional due date. The progress bar follows the displayed semester. The footer counts both.
- **Project context** is the working summary. The mentor link contains public research context and questions for the next meeting.
- **Materials** collects papers and links. Use Compare to select two or three references. Citation and method fields are optional.
- **Notes** accepts freeform notes, research gaps, questions, decisions and experiment plans. Earlier revisions can be restored as a new version.
- **Export** downloads a snapshot of current and archived entries in Markdown or JSON. It excludes the revision journal.

## Implementation

React and TypeScript run with Vinext. The application uses a server-side D1 binding named DB. The first load merges the starter material with each signed-in user's latest entries. Saving appends a version and rejects stale edits. Archived entries remain recoverable. The database and deployment settings are separate from source control.

The proposed network sizes, fault model and tools are discussion points. The interactive bit example illustrates integer arithmetic. Real measurements belong in the experiments.

## Local checks

Use Node.js 22.13 or newer. Install the locked dependencies with npm ci. Build the Worker with npm run build and initialize an empty development database once with the migration command below. Run npm run dev to open the local tracker. Development mode uses a local preview identity in the absence of a signed-in user.

```sh
node node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_military_maximus.sql
```

The hosted tracker relies on its private Sites gateway for trusted identity. Keep the development server on loopback. A separate deployment needs an authenticated gateway that supplies identity and strips untrusted identity headers, plus its own database and schema migration.
