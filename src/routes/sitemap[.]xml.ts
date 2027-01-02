// The list of pages for search engines. The pages themselves say which ones are translations of each other (head.ts).
import { createFileRoute } from '@tanstack/react-router'
import { LANGUAGES, pathOf } from '../texts/index.ts'

const urls = ['', '/cv'].flatMap((page) => LANGUAGES.map((lang) => `  <url><loc>${__SITE_URL__}${pathOf(lang, page)}</loc></url>`))
const XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`

export const Route = createFileRoute('/sitemap.xml')({
  server: { handlers: { GET: () => new Response(XML, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }) } },
})
