import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "learn-mcp-step-02",
    // Today's date in UTC. No nodejs_compat flag: Node.js compatibility is on
    // by default for compatibility dates from 2026-08-04.
    compatibilityDate: "2026-12-12",
    entrypoint: "src/index.ts",
    env: {
      // The notes live here, where every copy of the Worker can read them.
      NOTES: bindings.kv({ id: "dd9eb419d05d4130ab1340bfa584bdc7" }),
    },
  },
});
