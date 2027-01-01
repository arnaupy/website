// The CV: the same texts as the tree, plain and quick to read. scripts/make-pdfs.ts prints this page to make the PDFs.
import { createFileRoute } from '@tanstack/react-router'
import { headOf } from '../../head.ts'
import { EMAIL, GITHUB, LINKEDIN, PAPER } from '../../links.ts'
import { Nav } from '../../nav.tsx'
import { pdfOf } from '../../texts/index.ts'

export const Route = createFileRoute('/{-$lang}/cv')({
  head: ({ match: { context } }) => headOf(context.lang, '/cv', `${context.texts.cv.title} · Arnau Pérez`, context.texts.intro),
  component: Cv,
})

function Cv() {
  const { lang, texts } = Route.useRouteContext()
  const { cv } = texts
  return (
    <div className="plain">
      <Nav lang={lang} page="/cv" />
      <main>
        <h1>Arnau Pérez</h1>
        <p>{texts.intro}</p>
        <ul className="links">
          <li>{cv.place}</li>
          <li>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </li>
          {/* Written in full, because a printed link cannot be pressed */}
          {[LINKEDIN, GITHUB].map((link) => (
            <li key={link}>
              <a href={link}>{link.replace(/^https:\/\/(www\.)?/, '')}</a>
            </li>
          ))}
        </ul>
        <a className="button download" href={pdfOf(lang)} download>
          {cv.download}
        </a>

        <section>
          <h2>{texts.experience}</h2>
          {texts.jobs.map((job) => (
            <article key={job.when}>
              <h3>
                {job.role}, {job.company}
              </h3>
              <div className="when">{job.when}</div>
              <p>{job.summary}</p>
              {job.details.map((detail) => (
                <p key={detail}>{detail}</p>
              ))}
            </article>
          ))}
        </section>

        <section>
          <h2>{cv.publication}</h2>
          <article>
            <h3>
              <a href={PAPER} lang="en">
                Advanced ingestion process powered by LLM parsing for RAG system
              </a>
            </h3>
            <div className="when">{cv.publicationWhen}</div>
          </article>
        </section>

        <section>
          <h2>{cv.studies}</h2>
          {texts.studies.map((study) => (
            <article key={study.name}>
              <h3>
                {study.name}, {study.place}
              </h3>
              <div className="when">{study.when}</div>
              {study.details && <p>{study.details}</p>}
            </article>
          ))}
        </section>

        <section>
          <h2>{cv.languages}</h2>
          <p>{cv.languageList}</p>
        </section>
        <section>
          <h2>{cv.also}</h2>
          <p>{cv.alsoText}</p>
        </section>
      </main>
    </div>
  )
}
