import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Tests run inside the Workers runtime (workerd), configured from the same
// cloudflare.config.ts we deploy, so they exercise the real Worker, not a Node imitation.
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
});
