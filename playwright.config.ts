import { defineConfig, devices } from '@playwright/test'
import { APP, APP_WITHOUT_GITHUB, FAKES } from './tests/settings.ts'

/** Starts the built site. `github` is the address it asks for the projects. */
const startApp = (url: string, github: string) => ({
  command: 'node .output/server/index.mjs',
  url: `${url}/cv`,
  reuseExistingServer: false,
  env: { PORT: new URL(url).port, GITHUB_API_URL: github, RESEND_API_URL: `${FAKES}/resend`, RESEND_API_KEY: 'only-for-tests' },
})

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  use: { baseURL: APP, trace: 'retain-on-failure', actionTimeout: 5_000 },
  projects: [
    // Pixel 7 is an Android phone, so the same browser (Chromium) serves both sizes
    { name: 'phone', use: devices['Pixel 7'] },
    { name: 'computer', use: devices['Desktop Chrome'] },
  ],
  // Playwright starts these programs, and stops them at the end. The tests never talk to the real GitHub or Resend.
  webServer: [
    { command: 'node tests/fakes.ts', url: `${FAKES}/sent`, reuseExistingServer: false },
    startApp(APP, `${FAKES}/github`),
    startApp(APP_WITHOUT_GITHUB, `${FAKES}/broken`),
  ],
})
