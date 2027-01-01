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
          {/* A sun by day and a moon by night (styles.css) */}
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path className="sun" d="M12 7.500a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M4.9 4.900l1.8 1.800M17.3 17.300l1.8 1.800M4.9 19.100l1.8-1.800M17.3 6.700l1.8-1.8" />
            <path className="moon" d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z" />
          </svg>
        </button>
      </div>
    </header>
  )
}
