# Design and Evaluation of Fault-Resilient Deep Learning Accelerators on FPGA

A B.Tech. research workspace for investigating how faults in FPGA inference hardware affect predictions and what it costs to protect the datapath. The hardware description language for the project is **Verilog**.

[Open the tracker on Vercel](https://fault-resilient-deep-learning-accel.vercel.app/)

## Sharing the tracker

1. On the PC with your current work, choose **Share → Create team workspace** once. The tracker copies current and archived records. Prior revisions stay in the original local notebook.
2. Choose **Copy team link** and send it privately to your teammate. They should open that link and select **Join workspace**. Do not create two workspaces.
3. Use the same link on any additional device. A connected browser remembers its workspace. Active pages check for changes every five seconds and when they regain focus. Editing the same record from an older version prompts you to reopen the latest version.

Anyone with the link can view or edit your team data. Never post it in GitHub or a public chat. Save the link securely before clearing browser storage. Use **Team → Leave on this device** to reopen the separate local notebook. Leaving a device does not revoke its old link. A joining browser’s local entries remain separate. Theme and semester selection are device preferences.

The page encrypts entries with Web Crypto before sending them to the sync service. The team secret is in a URL fragment and browser storage. Only the derived access token, entry IDs, version numbers and encrypted contents are sent to the service. No GitHub access token is needed. Keep repository write access limited to trusted maintainers since they can publish changes to the frontend.

## Project status

**BTP Lab** is a one-page tracker for tasks, project context, materials and notes. The board, network and injection model are candidates for discussion with the faculty mentor. The starter examples illustrate the arithmetic. RTL implementation, hardware measurements and publication review are planned work.

## Using the workspace

- Trace signed integer arithmetic and flip a bit in a sample classifier output.
- Collect references, annotate them and compare two or three papers side by side.
- Link a gap to evidence. Revise architecture and tooling decisions without losing earlier versions.
- Track verification, fault injection, milestones and questions across semesters 6 and 7.
- Export the current notebook as Markdown or JSON from the three-dot menu.

The [workspace source](./workspace) includes a local development guide, the starter literature notes and the database schema. Live entries, private exports, credentials and deployment identifiers are excluded from Git. A fresh installation starts from the curated examples.

## Vercel deployment

Use the repository root as the Vercel project directory. Run `npm ci` and `npm run build` to produce the static site in `dist/`. Serve it locally with `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8080/.

The browser entry point shares the UI and starter content with the [Worker version](./workspace). Local mode uses IndexedDB. Team sync uses the Vercel rewrite for `/api/team` to a separately deployed D1 service. A plain local static server only supports local mode.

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
