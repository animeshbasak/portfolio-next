'use client'
import { useState, type FormEvent } from 'react'
const KINDS = ['Full-time role', 'Contract or freelance', 'Collaboration', 'Just saying hi']
export default function ContactForm() {
  const [say, setSay] = useState(''), [busy, setBusy] = useState(false)
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    setBusy(true); setSay('Sending')
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
      if (r.status === 400) { setSay('It did not send. Please check your name, email and message.'); setBusy(false); return }
      if (!r.ok) throw Error()
      form.reset(); setSay('Sent. I will reply by email.')
    } catch { setSay('It did not send. Please use the email or WhatsApp button above.') }
    setBusy(false)
  }
  return <form method="post" onSubmit={send}>
    <p className="meta">Please fill in all four fields.</p>
    <label>Your name<input name="name" required maxLength={120} autoComplete="name" /></label>
    <label>Your email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
    <label>What is it about?<select name="opportunityType" required defaultValue={KINDS[0]}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
    <label>Message<textarea name="message" required maxLength={5000} /></label>
    <button className="btn" aria-disabled={busy}>Send</button>
    <p className="say" role="status">{say}</p>
  </form>
}
