import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  expect: {
    timeout: 15_000,
  },
  use: {
    baseURL: "http://127.0.0.1:13010",
    headless: true,
    launchOptions: {
      executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--proxy-bypass-list=127.0.0.1,localhost"],
    },
  },
  webServer: [
    {
      command:
        "rm -f /tmp/horizon_e2e.db && HORIZON_DB_URL=sqlite:////tmp/horizon_e2e.db HORIZON_DEMO=1 HORIZON_LAB=0 .venv/bin/python -m scripts.seed_demo --reset && HORIZON_DB_URL=sqlite:////tmp/horizon_e2e.db HORIZON_DEMO=1 HORIZON_LAB=0 HORIZON_CORS_ORIGINS=http://127.0.0.1:13010 .venv/bin/uvicorn server:app --host 127.0.0.1 --port 18010",
      cwd: "..",
      url: "http://127.0.0.1:18010/api/health",
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: "env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY HORIZON_API_ORIGIN=http://127.0.0.1:18010 npm run start -- --port 13010",
      cwd: ".",
      url: "http://127.0.0.1:13010/",
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
