// Prints the CV page of each language to a PDF in public/. Run `npm run pdf` after changing the texts of the CV:
// a test fails when the PDFs are old.
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'
import { LANGUAGES, pathOf, pdfOf } from '../src/texts/index.ts'

const PORT = '4010'
const server = spawn(process.execPath, ['.output/server/index.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const lang of LANGUAGES) {
    const address = `http://localhost:${PORT}${pathOf(lang, '/cv')}`
    // The server needs a moment to start
    for (let attempt = 1; ; attempt++) {
      try {
        await page.goto(address, { waitUntil: 'networkidle' })
        break
      } catch (error) {
        if (attempt === 20) throw error
        await page.waitForTimeout(250)
      }
    }
    await page.pdf({ path: `public${pdfOf(lang)}`, preferCSSPageSize: true, tagged: true })
    console.log(`public${pdfOf(lang)}`)
  }
} finally {
  await browser.close()
  server.kill()
}
