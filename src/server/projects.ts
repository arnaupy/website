// The public repositories, asked to GitHub every time a page is made (about once an hour, see vite.config.ts).
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { GITHUB_USER } from '../links.ts'

export type Project = { name: string; description: string; url: string }

// The part of GitHub's answer that we use
type Repository = { name: string; description: string | null; html_url: string; fork: boolean; archived: boolean; topics: string[] }

/** The projects, newest work first. undefined if GitHub does not answer. */
export const getProjects = createServerFn().handler(async (): Promise<Project[] | undefined> => {
  const { GITHUB_API_URL = 'https://api.github.com', GITHUB_TOKEN } = process.env
  try {
    const response = await fetch(`${GITHUB_API_URL}/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`, {
      headers: { 'User-Agent': 'website', ...(GITHUB_TOKEN && { Authorization: `Bearer ${GITHUB_TOKEN}` }) },
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
    const repositories = (await response.json()) as Repository[]
    return repositories
      .filter((r) => !r.fork && !r.archived && !r.topics.includes('hide') && r.name !== GITHUB_USER)
      .map((r) => ({ name: r.name, description: r.description?.trim() ?? '', url: r.html_url }))
  } catch (error) {
    console.error('The list of projects failed:', error)
    // With an error status, Vercel keeps showing its last good copy of the page
    setResponseStatus(503)
  }
})
