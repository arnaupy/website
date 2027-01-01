// Sends one message of the contact form to my email, through Resend. Nothing is stored.
import { EMAIL } from '../links.ts'

export type ContactMessage = {
  email: string
  message: string
  website: string // a hidden field: people do not see it, and the robots that send spam fill it in
  seconds: number // how long the visitor needed to write
}

const isText = (value: unknown, longest: number): value is string => typeof value === 'string' && value.trim() !== '' && value.length <= longest

/** Answers 204 when the message was sent, 400 when something is wrong with it, and 502 when Resend fails. */
export async function sendMessage(request: Request) {
  const { RESEND_API_URL = 'https://api.resend.com', RESEND_API_KEY } = process.env
  // Only our own pages may use this address
  const origin = request.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) return new Response(null, { status: 403 })

  const body = (await request.json().catch(() => null)) as Partial<ContactMessage> | null
  if (!body || !isText(body.email, 200) || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(body.email) || !isText(body.message, 5_000))
    return new Response(null, { status: 400 })
  // Spam gets the same answer as a real message, so a robot does not learn from it
  if (body.website || !(Number(body.seconds) >= 2)) return new Response(null, { status: 204 })

  try {
    const response = await fetch(`${RESEND_API_URL}/emails`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Website <onboarding@resend.dev>', // Resend's own address, until the site has a domain
        to: EMAIL,
        reply_to: body.email,
        subject: `Message from ${body.email}`,
        text: body.message,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) throw new Error(`Resend answered ${response.status}`)
  } catch (error) {
    // Only the reason: the message itself must not end in the logs
    console.error('The contact message failed:', error)
    return new Response(null, { status: 502 })
  }
  return new Response(null, { status: 204 })
}
