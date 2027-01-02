// The frame of every page: the <html> document around the current route (<Outlet />).
import { createRootRoute, HeadContent, Outlet, Scripts, useParams } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { MODE_SCRIPT } from '../mode.ts'
import styles from '../styles.css?url'
import { langOf, pathOf, TEXTS } from '../texts/index.ts'

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    links: [
      { rel: 'stylesheet', href: styles },
      // My face in a circle. The iPhone gets a square one, because it cuts the corners itself and paints transparent ones black.
      { rel: 'icon', type: 'image/png', href: '/icon.png' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
    // Counts the visits without cookies. Vercel serves this file, so it only exists there.
    scripts: __ON_VERCEL__ ? [{ src: '/_vercel/insights/script.js', defer: true }] : [],
  }),
  shellComponent: Document,
  component: Outlet,
  notFoundComponent: NotFound,
})

/** The language of the address. An address that is not ours gets English. */
function useLang() {
  const { lang } = useParams({ strict: false }) as { lang?: string }
  return langOf(lang) ?? 'en'
}

function NotFound() {
  const lang = useLang()
  return (
    <main className="plain">
      <title>{TEXTS[lang].notFound}</title>
      <h1>{TEXTS[lang].notFound}</h1>
      <p>
        <a href={pathOf(lang)}>{TEXTS[lang].notFoundHelp}</a>
      </p>
    </main>
  )
}

function Document({ children }: { children: ReactNode }) {
  return (
    // The script adds data-mode to <html> before React starts. suppressHydrationWarning: React must not see it as a mistake.
    <html lang={useLang()} suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: the text is ours, and always the same */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
