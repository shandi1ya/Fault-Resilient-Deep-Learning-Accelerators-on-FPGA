import vinext from "vinext";
import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { sites } from "./scripts/vite/sites-vite-plugin";

export default defineConfig({
  server: { host: "127.0.0.1" },
  plugins: [
    vinext(),
    sites({ mockAuth: true }),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      inspectorPort: false,
      config: {
        main: "./worker/index.ts",
        compatibility_flags: ["nodejs_compat"],
        compatibility_date: "2026-05-15",
        d1_databases: [{
          binding: "DB",
          database_name: "btp-lab-local",
          database_id: "00000000-0000-4000-8000-000000000000",
        }],
      },
    }),
  ],
});
