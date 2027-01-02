import { GITHUB, LINKEDIN, X } from './links.ts'
import { SKILLS } from './skills.ts'
import { LANGUAGES, type Lang, pathOf, TEXTS } from './texts/index.ts'

const PHOTO = `${__SITE_URL__}/photo.png`

/** What search engines and the previews of shared links read. `page` is the address without the language. */
export function headOf(lang: Lang, page: string, title: string, description: string) {
  const address = (l: Lang) => __SITE_URL__ + pathOf(l, page)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Arnau Pérez' },
      { property: 'og:locale', content: TEXTS[lang].locale },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: address(lang) },
      { property: 'og:image', content: PHOTO },
      { property: 'og:image:alt', content: TEXTS[lang].photo },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:creator', content: X.replace('https://x.com/', '@') },
    ],
    links: [
      { rel: 'canonical', href: address(lang) },
      // The same page in every language
      ...LANGUAGES.map((l) => ({ rel: 'alternate', hrefLang: l, href: address(l) })),
    ],
  }
}

/** Who I am in the format of schema.org, for search engines and AI tools. */
export function personOf(lang: Lang) {
  const texts = TEXTS[lang]
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Arnau Pérez',
    url: `${__SITE_URL__}/`,
    image: PHOTO,
    description: texts.cv.about,
    jobTitle: texts.jobs[0]!.role,
    worksFor: { '@type': 'Organization', name: texts.jobs[0]!.company },
    alumniOf: { '@type': 'CollegeOrUniversity', name: texts.studies[0]!.place },
    address: { '@type': 'PostalAddress', addressLocality: texts.cv.place },
    knowsLanguage: ['es', 'ca', 'en', 'fr'],
    knowsAbout: SKILLS.flat(),
    sameAs: [LINKEDIN, GITHUB, X],
  }
  return { type: 'application/ld+json', children: JSON.stringify(person) }
}
