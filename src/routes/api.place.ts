import { createFileRoute } from '@tanstack/react-router'
import { readPlace } from '../server/place.ts'

export const Route = createFileRoute('/api/place')({
  // Each visitor has their own answer, so nobody may keep a copy
  server: { handlers: { GET: ({ request }) => Response.json(readPlace(request.headers), { headers: { 'Cache-Control': 'private, no-store' } }) } },
})
