// Plays the part of GitHub and Resend in the tests.
import { createServer } from 'node:http'
import { text } from 'node:stream/consumers'
import { FAKES } from './settings.ts'

const repository = (name: string, more = {}) => ({ name, description: `About ${name}`, url: `https://github.com/arnaupy/${name}`, isPrivate: false, primaryLanguage: { name: 'Python', color: '#3572A5' }, ...more })
const PINNED = [repository('first'), repository('secret', { isPrivate: true }), repository('without-description', { description: null, primaryLanguage: null })]

const sent: { reply_to: string }[] = []

createServer(async (request, response) => {
  const answer = (status: number, body: unknown) => response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))
  if (request.url === '/github/graphql' && (await text(request)).includes('pinnedItems')) return answer(200, { data: { user: { pinnedItems: { nodes: PINNED } } } })
  if (request.url === '/sent') return answer(200, sent)
  if (request.url === '/resend/emails') {
    const email = JSON.parse(await text(request))
    // A visitor with this address makes the sending fail
    if (email.reply_to.startsWith('fail')) return answer(500, {})
    sent.push(email)
    return answer(200, { id: '1' })
  }
  answer(500, {})
}).listen(new URL(FAKES).port)
