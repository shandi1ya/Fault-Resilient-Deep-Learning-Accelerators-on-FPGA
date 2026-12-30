# Design and Evaluation of Fault-Resilient Deep Learning Accelerators on FPGA

A B.Tech. research workspace for investigating how faults in FPGA inference hardware affect predictions and what it costs to protect the datapath. The hardware description language for the project is **Verilog**.

## Project status

The current deliverable is **BTP Lab**, the software workspace for planning and documenting the hardware study. The board, network and injection model are candidates for discussion with the faculty mentor. The starting examples illustrate the arithmetic. They are not measurements from an FPGA. No completed RTL implementation or publication is claimed.

## Using the workspace

- Trace signed integer arithmetic and flip a bit in a sample classifier output.
- Collect references, annotate them and compare two or three papers side by side.
- Link a gap to evidence. Revise architecture and tooling decisions without losing earlier versions.
- Track verification, fault injection, milestones and questions across semesters 6 and 7.
- Export the current notebook as Markdown or JSON from the sidebar.

The [workspace source](./workspace) includes a local development guide, the starter literature notes and the database schema. Live entries, private exports, credentials and deployment identifiers are excluded from Git. A fresh installation starts from the curated examples.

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
