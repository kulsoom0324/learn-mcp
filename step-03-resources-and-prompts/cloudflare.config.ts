import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "learn-mcp-step-03",
    // The newest date the pinned local runtime supports. No nodejs_compat flag: Node.js compatibility is on
    // by default for compatibility dates from 2026-08-04.
    compatibilityDate: "2026-12-22",
    entrypoint: "src/index.ts",
    env: {
      // The notes live here, where every copy of the Worker can read them.
      NOTES: bindings.kv({ id: "REPLACE_WITH_STEP_03_KV_ID" }),
    },
  },
});
