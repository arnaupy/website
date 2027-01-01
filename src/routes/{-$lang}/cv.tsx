// The CV: the whole story, as on LinkedIn, in plain HTML that people, search engines and AI tools can read.
// scripts/make-pdfs.ts prints this page to make the PDFs.
import { createFileRoute } from '@tanstack/react-router'
import { headOf } from '../../head.ts'
import { EMAIL, GITHUB, LINKEDIN, PAPER, PAPER_PDF, X } from '../../links.ts'
import { Nav } from '../../nav.tsx'
import { PAPER_JOB, SKILLS, STACKS } from '../../skills.ts'
import { pdfOf } from '../../texts/index.ts'

export const Route = createFileRoute('/{-$lang}/cv')({
  head: ({ match: { context } }) => {
    const { lang, texts } = context
    const head = headOf(lang, '/cv', `${texts.cv.title} · Arnau Pérez`, texts.intro)
    // The same facts in the format of schema.org, for search engines and AI tools
    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Arnau Pérez',
      description: texts.cv.about,
      jobTitle: texts.jobs[0]!.role,
      worksFor: { '@type': 'Organization', name: texts.jobs[0]!.company },
      alumniOf: { '@type': 'CollegeOrUniversity', name: texts.studies[0]!.place },
      address: { '@type': 'PostalAddress', addressLocality: texts.cv.place },
      knowsLanguage: ['es', 'ca', 'en', 'fr'],
      knowsAbout: SKILLS.flat(),
      sameAs: [LINKEDIN, GITHUB, X],
    }
    return { ...head, scripts: [{ type: 'application/ld+json', children: JSON.stringify(person) }] }
  },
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
        <p className="role">
          {texts.jobs[0]!.role}, {texts.jobs[0]!.company}
        </p>
        <p>{cv.about}</p>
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
          {texts.jobs.map((job, i) => (
            <article key={job.when}>
              <h3>
                {job.role}, {job.company}
              </h3>
              <div className="when">{job.when}</div>
              {job.about && <p>{job.about}</p>}
              <p>{job.lead}</p>
              <ul>
                {job.did.map(([what, text]) => (
                  <li key={what}>
                    <strong>{what}:</strong> {text}
                  </li>
                ))}
              </ul>
              {i === PAPER_JOB && (
                <p>
                  <strong>{cv.publication} (PDF):</strong> <a href={PAPER_PDF}>{PAPER_PDF.replace('https://', '')}</a>
                </p>
              )}
              {STACKS[i]!.length > 0 && (
                <p>
                  <strong>{cv.tools}:</strong> {STACKS[i]!.join(', ')}.
                </p>
              )}
            </article>
          ))}
        </section>

        <section>
          <h2>{cv.skills}</h2>
          <ul>
            {cv.skillGroups.map((group, i) => (
              <li key={group}>
                <strong>{group}:</strong> {SKILLS[i]!.join(', ')}.
              </li>
            ))}
          </ul>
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
            <p>{cv.publicationText}</p>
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
