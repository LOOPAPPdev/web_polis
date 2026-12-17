import { defineConfig } from '@playwright/test';

// Usa o Chromium já instalado no ambiente (/opt/pw-browsers); não baixa outro.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  use: { baseURL: 'http://localhost:4173', viewport: { width: 1920, height: 1080 }, trace: 'off' },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: true },
});
