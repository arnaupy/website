import { type FormEvent, useEffect, useRef, useState } from 'react'
import { EMAIL } from './links.ts'
import type { ContactMessage } from './server/contact.ts'
import type { Texts } from './texts/index.ts'

export function ContactForm({ texts }: { texts: Texts['contact'] }) {
  // "loading" until React is ready, because the button does nothing before
  const [state, setState] = useState<'loading' | 'ready' | 'sending' | 'sent' | 'failed' | 'limited'>('loading')
  const opened = useRef(0)
  const answer = useRef<HTMLDivElement>(null)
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
    // 429 comes from the Vercel firewall: see docs/adr/0001
    setState(response?.ok ? 'sent' : response?.status === 429 ? 'limited' : 'failed')
    // The button that had the focus is gone
    if (response?.ok) answer.current?.focus()
  }

  return (
    <form onSubmit={send} className={state}>
      {/* After sending they are hidden and not removed, so the page does not jump */}
      <div className="fields" inert={state === 'sent'}>
        <label>
          {texts.email}
          <input name="email" type="email" required maxLength={200} autoComplete="email" />
        </label>
        <label>
          {texts.message}
          <textarea name="message" required maxLength={5000} rows={3} />
        </label>
        {/* Hidden from people, also from the keyboard and screen readers. Only robots fill it in. */}
        <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>
      {/* Always on the page, so a screen reader reads the text when it appears */}
      <div className="answer" role="status" tabIndex={-1} ref={answer}>
        {state === 'sent' && (
          <>
            <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
              <path d="M32 62c0-12 0-20 0-28" fill="none" stroke="var(--leaf1)" strokeWidth="3" strokeLinecap="round" />
              <path d="M32 36C14 38 6 28 5 16c14-1 26 5 27 20Z" fill="var(--leaf1)" />
              <path d="M32 36c0-16 10-25 27-26 1 16-9 27-27 26Z" fill="var(--leaf2)" />
            </svg>
            {texts.sent}
          </>
        )}
        {(state === 'failed' || state === 'limited') && (
          <>
            {texts[state]} <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </>
        )}
      </div>
      <div className="last" inert={state === 'sent'}>
        <button type="submit" className="button" disabled={state === 'loading' || state === 'sending'}>
          {state === 'sending' ? texts.sending : texts.send}
        </button>
        <p>{texts.privacy}</p>
      </div>
    </form>
  )
}
