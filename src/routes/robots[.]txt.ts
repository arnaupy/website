// Tells search engines that they can read everything, and where the list of pages is.
import { createFileRoute } from '@tanstack/react-router'

const TEXT = `User-agent: *\nAllow: /\n\nSitemap: ${__SITE_URL__}/sitemap.xml\n`

export const Route = createFileRoute('/robots.txt')({
  server: { handlers: { GET: () => new Response(TEXT, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }) } },
})
