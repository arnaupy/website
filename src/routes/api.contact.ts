import { createFileRoute } from '@tanstack/react-router'
import { sendMessage } from '../server/contact.ts'

export const Route = createFileRoute('/api/contact')({
  server: { handlers: { POST: ({ request }) => sendMessage(request) } },
})
