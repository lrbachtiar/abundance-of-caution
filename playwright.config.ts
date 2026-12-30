import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests', fullyParallel: true, timeout: 30_000, reporter: 'list',
  use: { baseURL: 'http://localhost:4179', channel: 'chrome', viewport: { width: 390, height: 844 }, hasTouch: true, contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: 'npm run build && npm run preview -- --port 4179 --strictPort', url: 'http://localhost:4179', reuseExistingServer: false },
})
