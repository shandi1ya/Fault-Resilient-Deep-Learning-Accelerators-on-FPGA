export const kinds = [
  "lesson",
  "paper",
  "gap",
  "decision",
  "experiment",
  "milestone",
  "question",
  "note",
  "context",
] as const;
export type Kind = (typeof kinds)[number];
export type Section = Kind | "overview";
export type Attachment = {hash:string; name:string; size:number};
export type Entry = {
  attachment?: Attachment;
  id: string;
  kind: Kind;
  title: string;
  status: string;
  fields: Record<string, string>;
  version: number;
  updated: string;
  archived: boolean;
};
export const states: Record<Kind, string[]> = {
  note: ["Saved"],
  context: ["Saved"],
  lesson: ["To study", "In progress", "Completed"],
  paper: ["To read", "Reading", "Reviewed"],
  gap: ["Candidate", "Investigating", "Supported", "Ruled out"],
  decision: ["Proposed", "Evaluating", "Decided", "Revisit"],
  experiment: ["Planned", "Imported", "Running", "Analyzed", "Blocked"],
  milestone: ["Planned", "In progress", "Completed", "Blocked"],
  question: ["Open", "Discussing", "Resolved"],
};
export const names: Record<Kind, string> = {
  note: "Note",
  context: "Project context",
  lesson: "Prerequisite",
  paper: "Material",
  gap: "Research gap",
  decision: "Decision",
  experiment: "Experiment",
  milestone: "Task",
  question: "Question",
};
export const titles: Record<Section, string> = {
  overview: "Overview",
  note: "Notes",
  context: "Project context",
  lesson: "Research guide",
  paper: "Materials",
  gap: "Research gaps",
  decision: "Architecture & tools",
  experiment: "Experiments",
  milestone: "Roadmap",
  question: "Open questions",
};
export const project =
  "Design and Evaluation of Fault-Resilient Deep Learning Accelerators on FPGA";
export const faculty = "https://lnmiit.ac.in/faculty-list/prof-kusum-lata/";
export const scholar =
  "https://scholar.google.com/citations?user=psuyOOQAAAAJ&hl=en";
export type Field = [
  string,
  string,
  string,
  ("long" | "url" | "date" | "link" | string[])?,
];
const notes: Field = [
  "notes",
  "My notes",
  "Add your observations, follow-up tasks or meeting notes…",
  "long",
];
const link: Field = [
  "related",
  "Related entry",
  "Link a paper, decision or other entry",
  "link",
];
const url: Field = ["url", "Source link", "https://…", "url"];
export const fields: Record<Kind, Field[]> = {
  note: [notes, link, url],
  context: [
    [
      "notes",
      "Project context",
      "What are we working on? Which choices are still open?",
      "long",
    ],
  ],
  lesson: [
    ["concept", "Key idea", "Explain this concept in your own words.", "long"],
    [
      "example",
      "Worked example",
      "Try a numerical example or an RTL trace.",
      "long",
    ],
    [
      "task",
      "Check your understanding",
      "What should you be able to explain?",
      "long",
    ],
    ["answer", "Suggested answer", "Describe the reasoning.", "long"],
    notes,
    link,
    url,
  ],
  paper: [
    ["authors", "Authors", "First author et al."],
    ["year", "Year", "2026"],
    ["doi", "DOI", "10.…"],
    ["venue", "Venue", "Journal, conference or preprint"],
    url,
    [
      "method",
      "Method & hardware",
      "Which model, precision and platform did the authors use?",
      "long",
    ],
    ["fault", "Fault model", "Where and how do errors occur?", "long"],
    [
      "finding",
      "Key finding",
      "What was measured? Include uncertainty and a reference to a figure if available.",
      "long",
    ],
    [
      "limit",
      "Research gap & limitations",
      "What does this evidence leave unresolved for your BTP?",
      "long",
    ],
    notes,
    link,
  ],
  gap: [
    [
      "evidence",
      "Prior work",
      "Which studies have already addressed part of the question?",
      "long",
    ],
    [
      "unknown",
      "What remains unclear",
      "Which comparison or condition is missing?",
      "long",
    ],
    [
      "test",
      "Proposed test",
      "What observation could disprove your idea?",
      "long",
    ],
    link,
    notes,
    url,
  ],
  decision: [
    [
      "area",
      "Category",
      "",
      ["Architecture", "Tools", "Verification", "Dataset", "Implementation"],
    ],
    ["choice", "Current choice", "What are you considering or using?"],
    [
      "options",
      "Alternatives",
      "List realistic alternatives and trade-offs.",
      "long",
    ],
    ["reason", "Rationale", "What evidence supports this choice?", "long"],
    [
      "revisit",
      "Revisit when",
      "Which observation or constraint could change the choice?",
      "long",
    ],
    link,
    notes,
    url,
  ],
  experiment: [
    ["luts","LUTs","Used"],
    ["ffs","Flip-flops","Used"],
    ["dsps","DSPs","Used"],
    ["bram","BRAM tiles","Used"],
    ["power","Power (W)","Watts"],
    ["clock","Clock (MHz)","MHz"],
    ["latency","Latency (cycles)","Cycles"],
    ["accuracy","Accuracy (%)","0–100"],
    ["tolerance","Fault tolerance (%)","0–100"],
    ["injected","Faults injected","Total"],
    ["masked","Faults masked","Count"],
    ["slack","WNS (ns)","Signed slack"],
    ["commit","GitHub commit","7–40 character commit SHA"],
    ["rtl","Verilog file in GitHub","rtl/accelerator.v"],
    ["source","Result source","File and row"],
    [
      "hypothesis",
      "Hypothesis",
      "State a prediction that can be tested.",
      "long",
    ],
    [
      "setup",
      "Setup & baseline",
      "Model, FPGA part, tool version, RTL revision, inputs and seeds.",
      "long",
    ],
    [
      "fault",
      "Fault model & procedure",
      "Where, when and how often will you inject an error?",
      "long",
    ],
    [
      "metrics",
      "Measurements",
      "Record the denominator, performance and area measures.",
      "long",
    ],
    [
      "results",
      "Results",
      "Enter actual observations, counts and uncertainty after running.",
      "long",
    ],
    [
      "conclusion",
      "Interpretation",
      "Did the results support your hypothesis? What should change?",
      "long",
    ],
    ["date", "Run date", "", "date"],
    link,
    notes,
    ["url", "Evidence link", "https://…", "url"],
  ],
  milestone: [
    ["semester", "Semester", "", ["Semester 6", "Semester 7"]],
    ["date", "Target date", "", "date"],
    ["goal", "Work to do", "What steps are needed?", "long"],
    [
      "outcome",
      "Completion criteria",
      "What evidence should be ready for review?",
      "long",
    ],
    link,
    notes,
    url,
  ],
  question: [
    [
      "group",
      "Discuss with",
      "",
      ["Faculty mentor", "Project team", "Self-study"],
    ],
    ["context", "Context", "Why does this decision matter?", "long"],
    [
      "answer",
      "Answer / resolution",
      "Record the answer and how it affects the project.",
      "long",
    ],
    link,
    notes,
    url,
  ],
};
export function empty(kind: Kind): Entry {
  const data: Record<string, string> = {};
  for (const [k, , , type] of fields[kind])
    if (Array.isArray(type)) data[k] = type[0];
  return {
    id: "",
    kind,
    title: "",
    status: states[kind][0],
    fields: data,
    version: 0,
    updated: "",
    archived: false,
  };
}
export function safeURL(value: string) {
  try {
    const u = new URL(value);
    return ["https:", "http:"].includes(u.protocol) &&
      !u.username &&
      !u.password
      ? u.href
      : "";
  } catch {
    return "";
  }
}
