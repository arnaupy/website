// To add a language: copy en.ts, translate it, and add it here. The pages, the links and the PDFs follow.
import { ca } from './ca.ts'
import { en, type Texts } from './en.ts'
import { es } from './es.ts'

export const TEXTS = { en, es, ca }
export type { Texts }
export type Lang = keyof typeof TEXTS
export const LANGUAGES = Object.keys(TEXTS) as Lang[]

/** English lives at the root (/cv) and the others in their own folder (/es/cv). */
export const pathOf = (lang: Lang, page = '') => (lang === 'en' ? '' : `/${lang}`) + page || '/'

/** The language of the first part of the address: none is English. Returns undefined if it is not one of ours. */
export function langOf(param: string | undefined): Lang | undefined {
  if (param === undefined) return 'en'
  return LANGUAGES.find((lang) => lang === param && lang !== 'en')
}

export const pdfOf = (lang: Lang) => `/arnau-perez-cv-${lang}.pdf`
