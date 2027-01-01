import { switchMode } from './mode.ts'
import { LANGUAGES, type Lang, pathOf, TEXTS } from './texts/index.ts'

/** The links at the top of every page. `page` is where we are, to change language without leaving it. */
export function Nav({ lang, page }: { lang: Lang; page: '' | '/cv' }) {
  const { nav, experience, cv } = TEXTS[lang]
  // Normal links (<a>) instead of the router's: every page then comes ready from Vercel's copy
  return (
    <header className="nav">
      <nav aria-label={nav.menu}>
        {page === '' ? <a href="#experience">{experience}</a> : <a href={pathOf(lang)}>{nav.home}</a>}
        <a href={pathOf(lang, '/cv')} aria-current={page === '/cv' ? 'page' : undefined}>
          {cv.title}
        </a>
      </nav>
      <div>
        <nav aria-label={nav.languages}>
          {LANGUAGES.map((l) => (
            <a key={l} href={pathOf(l, page)} lang={l} hrefLang={l} title={TEXTS[l].language} aria-current={l === lang ? 'true' : undefined}>
              {l.toUpperCase()}
            </a>
          ))}
        </nav>
        <button type="button" className="mode" onClick={switchMode} aria-label={nav.mode} title={nav.mode}>
          {/* A circle, half dark and half light */}
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  )
}
