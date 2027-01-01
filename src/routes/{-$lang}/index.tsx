// The home page. The texts are normal HTML, and growTree draws the landscape and the tree behind them.
import { createFileRoute } from '@tanstack/react-router'
import { type CSSProperties, useEffect, useRef } from 'react'
import { ContactForm } from '../../contact-form.tsx'
import { headOf } from '../../head.ts'
import { EMAIL, GITHUB, LINKEDIN, X } from '../../links.ts'
import { Nav } from '../../nav.tsx'
import { getProjects } from '../../server/projects.ts'
import { pathOf } from '../../texts/index.ts'
import { growTree } from '../../tree/growth.ts'

export const Route = createFileRoute('/{-$lang}/')({
  loader: () => getProjects(),
  head: ({ match: { context } }) => headOf(context.lang, '', context.texts.title, context.texts.intro),
  component: Home,
})

function Home() {
  const { lang, texts } = Route.useRouteContext()
  const projects = Route.useLoaderData()
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => growTree(page.current!), [])

  return (
    <div className="home" ref={page}>
      <svg id="land" aria-hidden="true" />
      <svg id="wood" aria-hidden="true" />
      <main>
        {/* The first screen. It stays in place and fades out while the tree comes up (growth.ts). */}
        <div className="intro">
          <Nav lang={lang} page="" />
          <section className="hero">
            <div>
              <h1>Arnau Pérez</h1>
              <p className="role">{texts.jobs[0]!.role}</p>
              <p>{texts.intro}</p>
              <div className="actions">
                <a className="button" href="#contact">
                  {texts.write}
                </a>
                <a href={pathOf(lang, '/cv')}>{texts.seeCv}</a>
              </div>
            </div>
            <img className="face" src="/photo.png" alt={texts.photo} width={288} height={288} />
          </section>
          <a className="more" href="#projects">
            {texts.more}
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        {/* The newest work, at the top of the tree */}
        <section id="projects">
          <h2>{texts.projects}</h2>
          {projects ? (
            <ul>
              {projects.slice(0, 4).map((project) => (
                <li key={project.name}>
                  <a href={project.url}>{project.name}</a>
                  {/* The descriptions come from GitHub, always in English */}
                  <span lang="en">{project.description}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {texts.projectsMissing} <a href={`${GITHUB}?tab=repositories`}>{texts.allProjects}</a>
            </p>
          )}
        </section>

        <section id="experience" style={{ '--jobs': texts.jobs.length } as CSSProperties}>
          <h2>{texts.experience}</h2>
          <ol>
            {texts.jobs.map((job, i) => (
              <li key={job.when} style={{ '--i': i } as CSSProperties}>
                <div className="when">{job.when}</div>
                <h3>{job.role}</h3>
                <p>
                  {job.company}. {job.summary}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <div className="ground">
          <section id="roots">
            <h2>{texts.roots}</h2>
            <ul>
              {texts.studies.map((study) => (
                <li key={study.name}>
                  <h3>{study.name}</h3>
                  <p>
                    {study.place}, {study.when}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section id="contact">
            <div>
              <h2>{texts.contact.title}</h2>
              <p>
                {texts.contact.intro} <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
              <p>{texts.contact.privacy}</p>
            </div>
            <ContactForm texts={texts.contact} />
          </section>
        </div>
      </main>
      <footer>
        <a href={LINKEDIN}>LinkedIn</a>
        <a href={X}>X</a>
        <a href={GITHUB}>GitHub</a>
      </footer>
    </div>
  )
}
