import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180000,
  workers: process.env.CI ? 1 : 2,               // jeder Browser rendert ohne Grafikkarte (SwiftShader): mehr parallel macht alle langsam
  use: { baseURL: 'http://localhost:4173', viewport: { width: 1600, height: 900 },
         launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
});
