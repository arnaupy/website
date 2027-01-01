import { LANGUAGES, type Lang, pathOf } from './texts/index.ts'

/** What search engines and the previews of shared links read. `page` is the address without the language. */
export function headOf(lang: Lang, page: string, title: string, description: string) {
  const address = (l: Lang) => __SITE_URL__ + pathOf(l, page)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: address(lang) },
      { property: 'og:image', content: `${__SITE_URL__}/photo.png` },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [
      { rel: 'canonical', href: address(lang) },
      // The same page in every language
      ...LANGUAGES.map((l) => ({ rel: 'alternate', hrefLang: l, href: address(l) })),
    ],
  }
}
