import { Entry, Kind, empty, faculty } from "./model";
export const seed: Entry[] = [];
function add(
  kind: Kind,
  id: string,
  title: string,
  fields: Record<string, string>,
  status?: string,
) {
  const item = empty(kind);
  seed.push({
    ...item,
    id,
    title,
    fields: { ...item.fields, ...fields },
    status: status || item.status,
  });
}
function paper(
  id: string,
  title: string,
  authors: string,
  year: string,
  venue: string,
  url: string,
  method: string,
  fault: string,
  finding: string,
  limit: string,
) {
  add("paper", id, title, {
    authors,
    year,
    venue,
    url,
    method,
    fault,
    finding,
    limit,
  });
}
paper(
  "jon26",
  "Analysis of Single Event Induced Bit Faults in a Deep Neural Network Accelerator Pipeline",
  "N. Jonckers et al.",
  "2026",
  "Journal of Instrumentation",
  "https://arxiv.org/html/2512.00028v1",
  "Register-transfer level (RTL) simulation of a systolic array. Three workloads cover a fully connected network and LeNet on MNIST, plus LeNet on CIFAR-10. The linked open manuscript appeared in 2025. Journal DOI 10.1088/1748-0221/21/02/C02021.",
  "A single bit flips in a pipeline register at a sampled clock cycle. Compare each run with a clean run of the same image.",
  "Figure 3 separates numerical differences from label changes. Accumulator sensitivity varies substantially across the tested networks.",
  "Test whether a ranking of bit positions transfers across training runs. The reported probabilities apply to the authors’ workloads.",
);
paper(
  "lata25",
  "Privacy-preserving brain tumor detection using FPGA-accelerated deep learning on Kria KV260 for smart healthcare",
  "K. Lata, P. Singh, S. Saini & L. R. Cenkeramaddi",
  "2025",
  "Computer Methods and Programs in Biomedicine Update",
  "https://www.sciencedirect.com/science/article/pii/S2666990025000308",
  "Prof. Kusum Lata and colleagues use Vitis AI to deploy quantized CNNs on the Kria KV260. Figure 2 separates host processing from FPGA inference.",
  "The study focuses on deployment and image privacy. It does not measure transient faults in accumulator registers.",
  "The paper demonstrates an INT8 image classification workflow on an FPGA platform. Trace the conversion from a trained model to deployed inference.",
  "Use this as deployment context. Ask whether the lab has a board and reusable Verilog design available for this project.",
);
paper(
  "tmr22",
  "Fault-Tolerant Neural Network Accelerators With Selective TMR",
  "T. García Bertoa et al.",
  "2022",
  "IEEE Design & Test · online publication",
  "https://doi.org/10.1109/MDAT.2022.3174181",
  "Use sensitivity analysis to choose which output channels of a quantized CNN to replicate in the FINN FPGA framework.",
  "Emulated stuck-at errors on a channel. Three copies of selected computations feed a majority voter.",
  "The authors reach selected minimum accuracy targets with fewer replicated channels than full triple modular redundancy (TMR) would require.",
  "Compare their channel-level strategy with selective register protection. The size and lifetime of an injected error differ.",
);
paper(
  "jon24",
  "Single-Event Upset Analysis of a Systolic Array based Deep Neural Network Accelerator",
  "N. Jonckers et al.",
  "2024",
  "arXiv · 2405.15381",
  "https://arxiv.org/abs/2405.15381",
  "RTL fault injection across the array and post-processing registers under constrained inputs and full utilization.",
  "Single-event upsets in groups of flip-flops. The study measures propagation probability and numerical error magnitude.",
  "Wide registers can produce large errors. ReLU can mask errors in the signal path.",
  "Read the 2026 follow-up before proposing real workloads as a new contribution.",
);
paper(
  "fort25",
  "FORTALESA: Fault-tolerant reconfigurable systolic array for DNN inference",
  "N. Cherezova, A. Jutman & M. Jenihhin",
  "2025",
  "Microprocessors and Microsystems",
  "https://doi.org/10.1016/j.micpro.2025.105222",
  "The authors evaluate four implementations of a reconfigurable array. Different network layers can use different execution modes.",
  "Transient and permanent errors in registers and arithmetic within processing elements.",
  "Layer-specific execution modes offer a trade-off between throughput, resources and reliability.",
  "Compare the cost of a configurable design with a fixed protection scheme on the same device. Normalize workloads before comparing speed.",
);
paper(
  "xu21",
  "Reliability Evaluation and Analysis of FPGA-Based Neural Network Acceleration System",
  "D. Xu et al.",
  "2021",
  "IEEE Transactions on VLSI Systems",
  "https://doi.org/10.1109/TVLSI.2020.3046075",
  "An ARM-FPGA platform with fault injection evaluates neural network inference and system behavior.",
  "Hardware injection at different error rates, with conventional TMR evaluated as a protection strategy.",
  "Stalls and timeouts matter for system reliability. Accuracy alone can miss failed inferences.",
  "Record incomplete trials separately. Register-only injection cannot establish system-level coverage.",
);
paper(
  "yang26",
  "Memory efficient soft error mitigation for CNN accelerators exploiting nonmonotonic bit sensitivity",
  "S. Yang et al.",
  "2026",
  "Microelectronics Reliability",
  "https://doi.org/10.1016/j.microrel.2026.116106",
  "Profile sensitivity by bit position for single-precision floating-point weights stored in memory.",
  "Single-event upsets in stored model weights.",
  "Some middle exponent bits were especially sensitive. The authors propose selective protection based on those measurements.",
  "An integer running sum has no exponent. Re-evaluate sensitivity for the chosen arithmetic format.",
);
function lesson(
  id: string,
  title: string,
  concept: string,
  example: string,
  task: string,
  answer: string,
  related: string,
) {
  add(
    "lesson",
    id,
    title,
    { concept, example, task, answer, related },
    id === "mac" ? "In progress" : undefined,
  );
}
lesson(
  "mac",
  "From a CNN layer to hardware",
  "During inference a trained network applies its weights to new inputs. A dedicated accelerator maps repeated arithmetic to hardware. One multiply-accumulate (MAC) unit multiplies an input by a weight and adds the product to a running sum.",
  "For a 32 × 32 × 3 input, sixteen 3 × 3 filters, stride 1 and padding 1, the output has 32 × 32 × 16 values. Each uses 27 products. That gives 442,368 MAC operations per image.",
  "At 100 MHz, how long would 16 parallel MAC units need in the ideal case? What will increase that time?",
  "442,368 / 16 = 27,648 cycles, or 276.48 microseconds. The estimate assumes a result per unit per cycle. Memory stalls, pipeline startup and control cycles add time.",
  "lata25",
);
lesson(
  "precision",
  "Signed arithmetic and quantization",
  "Quantization maps real values to a smaller set of integer codes. Record the scale, zero point, rounding and saturation at every layer. Two signed 8-bit values produce a product that fits in 16 signed bits.",
  "A signed byte represents −128 through 127. The largest positive product is (−128) × (−128) = 16,384. A running sum needs extra bits for multiple terms and the bias.",
  "Can a signed 23-bit register always hold the sum of 256 such products with zero bias?",
  "No. The maximum possible sum is 4,194,304. A signed 23-bit register stops at 4,194,303. Use at least 24 bits for this case, then check bias bounds.",
  "arithmetic",
);
lesson(
  "rtl",
  "Verilog registers and control",
  "Register-transfer level design describes data stored on clock edges and the logic between them. Use explicitly signed operands, full-width intermediates and nonblocking assignments in clocked blocks.",
  "With a sum of 6, a product of −2 and enable high, the next registered sum should be 4. A disabled cycle must leave the sum unchanged.",
  "Design tests for reset, back-to-back neurons and a stall during a dot product. Which state must hold?",
  "Hold the running sum and the corresponding indices during a stall. Initialize each new neuron once with its bias. Specify whether the last product and the output valid flag occur on the same cycle.",
  "rtl-lang",
);
lesson(
  "mapping",
  "FPGA resources and timing",
  "An FPGA offers configurable logic lookup tables (LUTs), flip-flops, memory blocks and dedicated arithmetic blocks (DSPs). More parallel units need enough memory bandwidth to stay busy.",
  "A candidate network with 784 inputs, hidden layers of 32 and 16, and 10 outputs needs 25,760 one-byte weights, about 25.2 KiB before biases and buffers.",
  "What would you check before increasing the number of MAC units?",
  "Inspect memory ports, resource utilization and timing slack after implementation. Compare latency in seconds as well as cycles on the same FPGA.",
  "device",
);
lesson(
  "faults",
  "Fault propagation and masking",
  "A transient event may flip a bit until it is overwritten. A permanent stuck-at fault keeps a bit at one value. Faults can produce a numerical error without changing a predicted label.",
  "The two leading scores are 13 and 10. Binary 00001101 is 13. Flipping bit 0 gives 12 and preserves the winner. Flipping bit 2 instead gives 9 and changes the winning class.",
  "Compare a corrupted weight reused over a feature map with an accumulator upset confined to one output. Which has wider reach?",
  "The weight may affect many outputs. The accumulator initially affects one, but a sign-bit error there could still dominate the final prediction. Measure both error magnitude and label changes.",
  "jon26",
);
lesson(
  "redundancy",
  "Selective redundancy and verification",
  "Triple modular redundancy stores three copies and uses a majority vote. For state protection, feed the voted value back into the next update. Verify that synthesis preserves all intended copies.",
  "One erroneous copy is masked if the other two and the voter work correctly. A shared multiplier feeding the same wrong value into all copies defeats this protection.",
  "How would you compare a selective scheme with an unprotected circuit fairly?",
  "Replay the same inputs, logical bit positions and active cycles. Define how replicas are sampled. Compare clean correctness, paired label changes, timeouts and hardware cost.",
  "tmr22",
);
add("gap", "ranking", "Does a bit ranking survive retraining?", {
  evidence:
    "Published studies find that register sensitivity depends on the workload. Selective protection at channel level also has prior work.",
  unknown:
    "Under the same four-bit protection budget, does a ranking from one training run reduce label changes more than protecting bits 31 to 28 after retraining?",
  test: "Rank a 32-bit accumulator on calibration images. Freeze the selection. Compare on held-out inputs with fresh training seeds and a new ranking. Report ties and confidence intervals.",
  related: "jon26",
});
add("gap", "reuse", "How does register reuse affect prediction errors?", {
  evidence:
    "The 2026 pipeline study identifies how long a value is vulnerable as a relevant factor.",
  unknown:
    "For a fixed network, how does the ratio of silent score changes to label changes vary as MAC parallelism changes?",
  test: "Compare two schedules with identical numerical rules. Record active cycles per stored value and report both per-injection and exposure-weighted results.",
  related: "jon26",
});
function decision(
  id: string,
  title: string,
  area: string,
  choice: string,
  options: string,
  reason: string,
  revisit: string,
  related = "",
  status = "Proposed",
) {
  add(
    "decision",
    id,
    title,
    { area, choice, options, reason, revisit, related },
    status,
  );
}
decision(
  "rtl-lang",
  "Hardware description language",
  "Implementation",
  "Verilog",
  "Keep reference calculations in Python separate from the synthesizable design.",
  "Verilog is the agreed language for this BTP. It gives direct control of register boundaries and updates.",
  "Review the supported Verilog standard once the lab tools are known.",
  "rtl",
  "Decided",
);
decision(
  "device",
  "Target FPGA board",
  "Tools",
  "Board to confirm with Prof. Lata",
  "Kria KV260 if available, or a supported teaching board in the lab.",
  "The mentor’s KV260 paper provides deployment context. Confirm access, memory, DSP budget and timing constraints.",
  "The lab confirms the device and part number.",
  "lata25",
  "Evaluating",
);
decision(
  "net",
  "Model and dataset",
  "Dataset",
  "Small fully connected MNIST classifier",
  "A small convolutional network if the project requires a CNN.",
  "A 784 → 32 → 16 → 10 network makes layer-by-layer checking tractable.",
  "The mentor specifies the baseline or a model is ready for extension.",
  "qbaseline",
);
decision(
  "arithmetic",
  "Datapath and precision",
  "Architecture",
  "One shared MAC with signed INT8 operands and a 32-bit accumulator",
  "Use multiple lanes if memory and timing allow. Size the accumulator from actual bounds.",
  "A reused MAC gives a clear path from a fault to an output. Add the bias once, apply ReLU on hidden layers, then rescale with documented rounding.",
  "The bit-exact model or implementation report indicates a bottleneck.",
  "net",
);
decision(
  "faultmodel",
  "Initial fault model",
  "Verification",
  "One transient accumulator upset per inference",
  "Weight storage upsets, stuck-at defects or a separate study of configuration errors.",
  "A single stored bit flip gives a controlled first comparison. Protection of other resources requires distinct experiments.",
  "The mentor confirms the intended failure mode.",
  "qfault",
);
decision(
  "tools",
  "Simulation and implementation tools",
  "Tools",
  "Icarus Verilog, GTKWave and an integer Python reference",
  "Vivado for a supported AMD device or Quartus Prime for a supported Altera device.",
  "Use a reference to check every output before drawing reliability conclusions. The FPGA vendor determines the implementation flow.",
  "Board selection and lab licenses are confirmed.",
  "device",
);
add(
  "experiment",
  "baseline",
  "Verify clean inference against the integer reference",
  {
    hypothesis:
      "The Verilog design produces the same layer outputs as the fixed-point reference.",
    setup:
      "Record the model version, quantization settings, seed, RTL revision and simulator version. Include signed extremes and stalls.",
    fault:
      "No fault injection. Compare each selected layer after quantization, then compare final scores and labels.",
    metrics:
      "Mismatch count, first divergent cycle, clean accuracy and cycles per input.",
    related: "arithmetic",
  },
);
add("experiment", "sweep", "Sweep single-bit accumulator upsets", {
  hypothesis: "The frequency of prediction changes varies by bit position.",
  setup:
    "Use a verified baseline and identical held-out images. Save logical bit, cycle, input ID and random seed for each paired trial.",
  fault:
    "Flip one stored bit after an active edge and let the state evolve normally. Do not continually force the value.",
  metrics:
    "Count unchanged outputs, score changes with the same label, label changes, and timeouts separately. Compare accuracy with true labels, too.",
  related: "faultmodel",
});
add("experiment", "protect", "Compare selective register protection", {
  hypothesis:
    "A calibrated subset can reduce prediction changes at the same protected-bit count as the highest-bit rule.",
  setup:
    "Compare unprotected, top four bits, calibrated four bits and all accumulator bits triplicated. Keep the device, clock target and inputs fixed.",
  fault:
    "Replay logical bit and cycle pairs, changing one replica for a protected bit. Verify the voter and inspect the implemented copies.",
  metrics:
    "Paired label-change rate, confidence intervals grouped by image, LUTs, flip-flops, DSPs, memory, slack and cycles. Measure injection circuitry separately.",
  related: "ranking",
});
function mile(
  n: number,
  title: string,
  goal: string,
  outcome: string,
  related: string,
) {
  add(
    "milestone",
    "milestone-" + n,
    title,
    { goal, outcome, related, semester: n <= 5 ? "Semester 6" : "Semester 7" },
    n === 1 ? "Completed" : n === 2 ? "In progress" : undefined,
  );
}
mile(
  1,
  "Confirm project topic and mentor",
  "Record the BTP topic, faculty mentor and HDL.",
  "Faculty mentor Prof. Kusum Lata, FPGA fault resilience and Verilog confirmed.",
  "rtl-lang",
);
mile(
  2,
  "Review accelerator fundamentals",
  "Trace a convolution, a signed MAC and a bit flip by hand. Complete the prerequisites that need practice.",
  "Explain why an internal numerical error may leave the predicted class unchanged.",
  "mac",
);
mile(
  3,
  "Compare papers and identify a gap",
  "Read the mentor paper and the two Jonckers studies. Compare them with a protection method.",
  "A short literature review with one falsifiable research question and evidence of how it differs from prior work.",
  "jon26",
);
mile(
  4,
  "Select architecture and tools",
  "Confirm the FPGA, network, bit widths, fault model and test strategy with the mentor.",
  "A reviewed block diagram and decision log, with reasons for the baseline.",
  "arithmetic",
);
mile(
  5,
  "Implement and verify baseline RTL",
  "Check one neuron, one layer and complete inference in Verilog. Run a small injection pilot.",
  "Reference comparison, a waveform trace and preliminary synthesis results.",
  "baseline",
);
mile(
  6,
  "Measure baseline fault sensitivity",
  "Plan an injection campaign with reproducible seeds. Keep calibration and test inputs separate.",
  "Bit-position plots and paired outcome counts with uncertainty.",
  "sweep",
);
mile(
  7,
  "Implement protection variants",
  "Build the selected design and fair comparisons. Check that redundancy survives synthesis.",
  "Regression results and post-synthesis evidence that replicas are independent.",
  "protect",
);
mile(
  8,
  "Compare on the target FPGA",
  "Replay examples on the chosen device. Label simulated, estimated and measured results clearly.",
  "A reproducible comparison of reliability, latency and resource use.",
  "device",
);
mile(
  9,
  "Validate the research contribution",
  "Repeat the experiment with fresh model weights and review new publications.",
  "Evidence for a bounded claim, limitations and a decision about writing a paper.",
  "ranking",
);
mile(
  10,
  "Complete the report and paper draft",
  "Write the method, results, related work and limitations. Prepare figures, references, reproducibility notes and a demonstration.",
  "Review with Prof. Lata. Decide on authorship, permissions and an appropriate venue before any submission.",
  "qpaper",
);
for (const [id, title, context, related] of [
  [
    "qfault",
    "Which fault model should we prioritize?",
    "Should the first study focus on transient upsets, permanent faults or another failure mode? A deliberate hardware Trojan has a different threat model.",
    "faultmodel",
  ],
  [
    "qbaseline",
    "Can we build on an existing lab accelerator?",
    "Ask about the earlier CNN accelerator project, reusable Verilog and whether the baseline must include convolution.",
    "lata25",
  ],
  [
    "qboard",
    "Which FPGA board is available in the lab?",
    "Confirm device, tools, access dates and whether the Kria KV260 is an option.",
    "device",
  ],
  [
    "qpaper",
    "What evidence would justify a publication?",
    "Clarify review expectations, hardware validation and the scope of a defensible contribution.",
    "ranking",
  ],
])
  add("question", id, title, {
    group: "Faculty mentor",
    context,
    related,
    url: id === "qbaseline" ? faculty : "",
  });
export function mergeSeed(records: Entry[]) {
  const lookup = new Map(records.map((v) => [v.id, v]));
  return [
    ...seed.map((v) => lookup.get(v.id) ?? v),
    ...records
      .filter((v) => !seed.some((s) => s.id === v.id))
      .sort((a, b) => a.updated.localeCompare(b.updated)),
  ];
}

add("context", "project-context", "Project context", {
  notes:
    "Build a neural network accelerator in Verilog and measure how hardware faults affect its predictions. Compare protection methods by area and latency.",
});
