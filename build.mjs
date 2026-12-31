import { build } from "esbuild";
import { cp, rm, writeFile } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await cp("workspace/public", "dist", { recursive: true });
const result = await build({
  entryPoints: ["workspace/app/browser.tsx"],
  outdir: "dist",
  entryNames: "[name]-[hash]",
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2020",
  external: ["/fonts/*", "/fpga.svg"],
  metafile: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
const outputs = Object.keys(result.metafile.outputs);
function asset(ext) {
  const file = outputs.find((key) => key.endsWith(ext));
  if (!file) throw Error("Missing bundle " + ext);
  return file.slice("dist/".length);
}

await writeFile("dist/index.html", `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <script>
    try {
      document.documentElement.dataset.theme =
        localStorage.getItem("btp-theme") === "light" ? "light" : "dark";
    } catch {}
  </script>
  <title>BTP Lab · FPGA Research Workspace</title>
  <meta name="description" content="Track milestones, materials and decisions for the fault-resilient FPGA accelerator project.">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/${asset('.css')}">
  <script defer src="/${asset('.js')}"></script>
</head>
<body>
  <div id="root"><noscript>Enable JavaScript to use BTP Lab.</noscript></div>
</body>
</html>
`);
