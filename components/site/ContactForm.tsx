'use client'
import { type FormEvent } from 'react'
import { EMAIL, WHATSAPP } from '../../lib/site/config'
const KINDS = ['Full-time role', 'Contract or freelance', 'Collaboration', 'Just saying hi']

/** Opens the visitor's own email app or WhatsApp with the message written. Nothing is sent or stored by this site. */
export default function ContactForm() {
  function open(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget), v = (k: string) => String(d.get(k) ?? '').trim()
    const by = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value'), text = `Hi Animesh,\n\n${v('message')}\n\n${v('name')}`
    if (by === 'whatsapp') window.open(`${WHATSAPP}?text=${encodeURIComponent(`${v('about')}\n\n${text}`)}`, '_blank', 'noopener')
    else location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${v('about')}, from ${v('name')}`)}&body=${encodeURIComponent(text)}`
  }
  return <form onSubmit={open}>
    <p className="meta">This opens your email or WhatsApp with the message ready. You press send there.</p>
    <label>Your name<input name="name" required maxLength={120} autoComplete="name" pattern=".*\S.*" title="Your name" /></label>
    <label>What is it about?<select name="about" defaultValue={KINDS[0]}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
    <label>Message<textarea name="message" required maxLength={1500} /></label>
    <div className="btns" style={{ marginTop: 0 }}><button className="btn" value="email">Open in email</button><button className="btn o" value="whatsapp">Open in WhatsApp</button></div>
  </form>
}
