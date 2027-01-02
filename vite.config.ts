// Vite turns the TypeScript and React files into files the browser understands.
import { existsSync } from 'node:fs'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'
import { LANGUAGES, pathOf } from './src/texts/index.ts'

// Vercel keeps a copy of every page and makes it again after an hour, which also refreshes the list of projects.
// If the new page comes with an error status, Vercel keeps the old copy and tries again soon.
// exposeErrBody: with no old copy yet, visitors see our page and not an empty error.
const hourly = { isr: { expiration: 3600, allowQuery: [], exposeErrBody: true } }
const pages = LANGUAGES.flatMap((lang) => [pathOf(lang), pathOf(lang, '/cv')])

// Instructions for the browser: no other site can show this one inside its own pages, where it could trick people,
// and nothing here needs the camera, the microphone or the exact place.
const safe = {
  headers: {
    'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  },
}

// Vercel says the public address of the site when it builds
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL

// The keys for your own computer. On Vercel they are in the settings of the project.
if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  define: { __SITE_URL__: JSON.stringify(host ? `https://${host}` : 'http://localhost:3000'), __ON_VERCEL__: JSON.stringify(Boolean(process.env.VERCEL)) },
  // Nitro makes the server: for Vercel when it builds there, and for Node.js anywhere else
  plugins: [tanstackStart(), nitro({ routeRules: { '/**': safe, ...Object.fromEntries(pages.map((page) => [page, hourly])) } }), react()],
})
