# Design and Evaluation of Fault-Resilient Deep Learning Accelerators on FPGA

A B.Tech. research workspace for investigating how faults in FPGA inference hardware affect predictions and what it costs to protect the datapath. The hardware description language for the project is **Verilog**.

[Open the tracker on Vercel](https://fault-resilient-deep-learning-accel.vercel.app/)

## Sharing the tracker

1. On the PC with your current work, choose **Share → Create team workspace** once. The tracker copies current and archived records. Prior revisions stay in the original local notebook.
2. Choose **Copy team link** and send it privately to your teammate. They should open that link and select **Join workspace**. Do not create two workspaces.
3. Use the same link on any additional device. A connected browser remembers its workspace. Active pages check for changes every five seconds and when they regain focus. Editing the same record from an older version prompts you to reopen the latest version.

Anyone with the link can view or edit your team data. Never post it in GitHub or a public chat. Save the link securely before clearing browser storage. Use **Team → Leave on this device** to reopen the separate local notebook. Leaving a device does not revoke its old link. A joining browser’s local entries remain separate. Theme and semester selection are device preferences.

The page encrypts entries with Web Crypto before sending them to the sync service. The team secret is in a URL fragment and browser storage. Only the derived access token, entry IDs, version numbers, opaque attachment IDs, chunk numbers and encrypted contents are sent to the service. No GitHub access token is needed. Keep repository write access limited to trusted maintainers since they can publish changes to the frontend.

## Project status

**BTP Lab** is a one-page tracker for tasks, project context, materials, experiments and notes. The board, network and injection model are candidates for discussion with the faculty mentor. The starter examples illustrate the arithmetic. RTL implementation, hardware measurements and publication review are planned work.

## Using the workspace

- Trace signed integer arithmetic and flip a bit in a sample classifier output.
- Collect references, annotate them and compare two or three papers side by side.
- Link a gap to evidence. Revise architecture and tooling decisions without losing earlier versions.
- Track verification, fault injection, milestones and questions across semesters 6 and 7.
- Export the current notebook as Markdown or JSON from the three-dot menu.

The [workspace source](./workspace) includes a local development guide, the starter literature notes and the database schema. Live entries, private exports, credentials and deployment identifiers are excluded from Git. A fresh installation starts from the curated examples.

## Vercel deployment

Use the repository root as the Vercel project directory. Run `npm ci` and `npm run build` to produce the static site in `dist/`. Serve it locally with `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8080/.

The browser entry point shares the UI and starter content with the [Worker version](./workspace). Local mode uses IndexedDB. Team sync uses a separately deployed D1 service. The production site connects directly with CORS and keeps a Vercel rewrite for `/api/team` as a network fallback. A plain local static server only supports local mode.

## Proposed study

Start with clean inference matched against a bit-exact reference. For each fault trial, replay a matching clean input and record whether the output values, the winning label or completion changed. Compare variants at a fixed clock target and FPGA part. Record synthesis and measured results separately.

| Stage | Evidence to collect |
| --- | --- |
| Semester 6 | Literature matrix, agreed fault model, baseline Verilog design, verification traces and pilot results |
| Semester 7 | Comparable protection variants, paired trials, resource and timing reports, limitations and manuscript decision |

## Starting references

- [Faculty mentor, Prof. Kusum Lata at LNMIIT Jaipur](https://lnmiit.ac.in/faculty-list/prof-kusum-lata/)
- [FPGA deployment on the Kria KV260, Lata et al.](https://doi.org/10.1016/j.cmpbup.2025.100205)
- [Single-event faults in DNN pipelines, Jonckers et al.](https://arxiv.org/abs/2512.00028)
- [Selective triple modular redundancy, García Bertoa et al.](https://doi.org/10.1109/MDAT.2022.3174181)

## Papers, results and recovery

- **Materials** accepts links and PDF attachments up to 12 MiB each. Record authors, venue, year, DOI, method, findings and open gaps. Filter reading status, compare up to three papers or copy a citation generated from saved metadata. Verify missing metadata before publication.
- **Experiments → Upload results** creates one editable run per data row or labelled report. Check the preview before saving. Download the CSV header template in that dialog. JSON supports arrays of objects, a single object and a runs array, with optional nested metrics. Plain reports support common Vivado utilization, total on-chip power and WNS rows, or labelled measurements such as LUTs and accuracy. Unsupported fields are omitted from the table and retained in the original file. Upload up to 100 runs at once. Separate reports produce separate rows.
- Use percent values from 0 to 100, watts, MHz and cycles. Explicit accuracy_fraction and fault_tolerance_fraction columns are converted to percentages. Power_mW is converted to watts. Fault tolerance is never inferred from accuracy. Enter a GitHub commit SHA and an optional repository-relative Verilog path to open the corresponding source. With no commit the link follows main. This integration only creates links.
- **More → Backup & restore** downloads a private, unencrypted .btp snapshot with current and archived entries plus their files. Keep it somewhere secure. Revision history stays in the workspace. Restore checks attachments, skips identical records and defaults to preserving edited records. Opt in to apply differences as new revisions. A failed multi-entry import can be resumed by selecting the file again. JSON exports contain metadata only.
- **Team → Replace private link** invalidates other devices' grants. Share the replacement privately. This changes access while retaining the encryption key and past revisions. It cannot recall previously downloaded copies. All holders of the active team link can rotate it. Team attachments are encrypted in chunks with a quota of 800 chunks of up to 660,000 bytes per team, including historical attachments.
