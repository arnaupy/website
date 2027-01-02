// The home page. The texts are normal HTML, and growTree draws the landscape and the tree behind them.
import { createFileRoute } from '@tanstack/react-router'
import { type CSSProperties, type MouseEvent, useEffect, useRef } from 'react'
import { ContactForm } from '../../contact-form.tsx'
import { headOf, personOf } from '../../head.ts'
import { EMAIL, GITHUB, PAPER, STUDY_LOGOS } from '../../links.ts'
import { Nav } from '../../nav.tsx'
import { getProjects } from '../../server/projects.ts'
import { PAPER_JOB } from '../../skills.ts'
import { Social } from '../../social.tsx'
import { pathOf } from '../../texts/index.ts'
import { startTour } from '../../tour.ts'
import { growTree } from '../../tree/growth.ts'

export const Route = createFileRoute('/{-$lang}/')({
  loader: () => getProjects(),
  head: ({ match: { context: { lang, texts } } }) => ({ ...headOf(lang, '', texts.title, texts.description), scripts: [personOf(lang)] }),
  component: Home,
})

/** The page goes down by itself. With the keyboard, or for who does not want movement, the link only goes to the projects. */
function tour(event: MouseEvent) {
  const keyboard = event.detail === 0
  if (keyboard || event.ctrlKey || event.metaKey || event.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.preventDefault()
  const top = (id: string) => document.querySelector<HTMLElement>(id)!.getBoundingClientRect().top + scrollY
  startTour({
    projects: top('#projects') - 60,
    // The last job is whole when it is about 480 pixels over the bottom of the screen
    landscape: top('#experience li:last-child') + 480 - innerHeight,
    // It begins to grow at the bottom of the screen
    lastRoot: top('#contact') - 130 - innerHeight,
  })
}

function Home() {
  const { lang, texts } = Route.useRouteContext()
  const projects = Route.useLoaderData()
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => growTree(page.current!), [])

  return (
    <div className="home" ref={page}>
      <svg id="land" aria-hidden="true" />
      <svg id="stars" aria-hidden="true" />
      <svg id="wood" aria-hidden="true" />
      <svg id="squirrel" aria-hidden="true" />
      <main>
        <Nav lang={lang} page="" />
        {/* The first screen. It stays in place and fades out while the tree comes up (growth.ts). */}
        <div className="intro">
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
                <Social />
              </div>
            </div>
            <img className="face" src="/photo.png" alt={texts.photo} width={288} height={288} />
          </section>
          {/* biome-ignore lint/a11y/useValidAnchor: it is a real link, which also works without JavaScript */}
          <a className="more" href="#projects" onClick={tour}>
            {texts.more}
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        {/* Above the top of the tree: a young stem with a twig for every project */}
        <section id="projects">
          <h2>{texts.projects}</h2>
          {projects ? (
            <ul>
              {projects.map((project) => (
                <li key={project.name}>
                  <a href={project.url}>
                    {project.name}
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                      <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                  {/* The descriptions come from GitHub, always in English */}
                  <p lang="en">{project.description}</p>
                  {project.language && (
                    <p className="language">
                      <i style={{ background: project.language.color ?? 'currentColor' }} />
                      {project.language.name}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {texts.projectsMissing} <a href={GITHUB}>{texts.allProjects}</a>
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
                  <strong>{job.company}.</strong> {job.summary}
                </p>
                {i === PAPER_JOB && (
                  <p>
                    <a href={PAPER}>{texts.paper}</a>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>

        <div className="ground">
          <section id="roots">
            <h2>{texts.roots}</h2>
            <ul>
              {texts.studies.map((study, i) => (
                <li key={study.name}>
                  {/* No alt: the name of the place is beside it */}
                  <img src={STUDY_LOGOS[i]} alt="" width={48} height={48} />
                  <div>
                    <h3>{study.name}</h3>
                    <p>
                      {study.place}, {study.when}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="contact">
            <div>
              <h2>{texts.contact.title}</h2>
              <p>{texts.contact.intro}</p>
              <a className="email" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
              <Social />
            </div>
            <ContactForm texts={texts.contact} />
          </section>
        </div>
      </main>
    </div>
  )
}
