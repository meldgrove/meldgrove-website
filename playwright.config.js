import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 8788);
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "./test",
  workers: 1,
  use: { baseURL, reducedMotion: "reduce" },
  webServer: {
    command: `wrangler pages dev --ip 127.0.0.1 --port ${port} --inspector-port 0 --log-level warn`,
    env: { WRANGLER_SEND_METRICS: "false" },
    url: baseURL,
  },
});
