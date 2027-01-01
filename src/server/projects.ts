// The repositories pinned on my GitHub profile, asked to GitHub every time a page is made (about once an hour, see vite.config.ts).
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { GITHUB_USER } from '../links.ts'

type Language = { name: string; color: string | null }
export type Project = { name: string; description: string; url: string; language: Language | null }

// GitHub's newer API (GraphQL): the question says which fields we want. The older one does not know what is pinned.
const QUESTION = `{ user(login: "${GITHUB_USER}") { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { name description url isPrivate primaryLanguage { name color } } } } } }`
type Repository = { name: string; description: string | null; url: string; isPrivate: boolean; primaryLanguage: Language | null }
type Answer = { data?: { user?: { pinnedItems: { nodes: Repository[] } } } }

/** The projects, in the order of the profile. undefined if GitHub does not answer. */
export const getProjects = createServerFn().handler(async (): Promise<Project[] | undefined> => {
  const { GITHUB_API_URL = 'https://api.github.com', GITHUB_TOKEN } = process.env
  try {
    const response = await fetch(`${GITHUB_API_URL}/graphql`, {
      method: 'POST',
      headers: { 'User-Agent': 'website', Authorization: `Bearer ${GITHUB_TOKEN}` },
      body: JSON.stringify({ query: QUESTION }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
    // GraphQL answers 200 also when the question fails, but then without the data
    const user = ((await response.json()) as Answer).data?.user
    if (!user) throw new Error('GitHub answered without the pinned repositories')
    return user.pinnedItems.nodes.filter((r) => !r.isPrivate).map((r) => ({ name: r.name, description: r.description?.trim() ?? '', url: r.url, language: r.primaryLanguage }))
  } catch (error) {
    console.error('The list of projects failed:', error)
    // With an error status, Vercel keeps showing its last good copy of the page
    setResponseStatus(503)
  }
})
