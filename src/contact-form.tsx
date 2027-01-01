import { type FormEvent, useEffect, useRef, useState } from 'react'
import type { ContactMessage } from './server/contact.ts'
import type { Texts } from './texts/index.ts'

export function ContactForm({ texts }: { texts: Texts['contact'] }) {
  // "loading" until React is ready, because the button does nothing before
  const [state, setState] = useState<'loading' | 'ready' | 'sending' | 'sent' | 'failed'>('loading')
  const opened = useRef(0)
  useEffect(() => {
    opened.current = Date.now()
    setState('ready')
  }, [])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget)) as Pick<ContactMessage, 'email' | 'message' | 'website'>
    setState('sending')
    const body: ContactMessage = { ...fields, seconds: (Date.now() - opened.current) / 1000 }
    const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
    setState(response?.ok ? 'sent' : 'failed')
  }

  return (
    <form onSubmit={send}>
      {state !== 'sent' && (
        <>
          <label>
            {texts.email}
            <input name="email" type="email" required maxLength={200} autoComplete="email" />
          </label>
          <label>
            {texts.message}
            <textarea name="message" required maxLength={5000} rows={5} />
          </label>
          {/* Hidden from people, also from the keyboard and screen readers. Only robots fill it in. */}
          <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" className="button" disabled={state === 'loading' || state === 'sending'}>
            {state === 'sending' ? texts.sending : texts.send}
          </button>
        </>
      )}
      {/* Always on the page, so a screen reader reads the text when it appears */}
      <p role="status">{state === 'sent' ? texts.sent : state === 'failed' ? texts.failed : ''}</p>
    </form>
  )
}
