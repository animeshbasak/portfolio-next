'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { fadeUp, stagger } from '@lib/motion'
import MockScreen from './MockScreen'
import LabVideo from './LabVideo'
import styles from './Lab.module.css'

type Project = {
  id: string
  name: React.ReactNode
  href?: string
  url: string
  badge: string
  live: boolean
  status: string
  /** HyperFrames prototype in /public/lab: {video}-light.mp4 and {video}-dark.mp4 */
  video: string
  /** One video for both themes, /public/lab/{video}.mp4 (the project's own demo) */
  single?: boolean
  alt: string
  description: string
  tags: string[]
}

// Each project shows a HyperFrames demo of its real UI (Trinetra's comes from its repo); insaneFit, in development and not built yet, shows concept screens marked as such.
// Order: public or in daily use first, then working locally, then in development, then in production.
// Status lines are exact: "Public" only where the code is on GitHub (Paarth One is not, yet).
const PROJECTS: Project[] = [
  {
    id: 'paarth',
    name: <em>PAARTH</em>,
    href: 'https://github.com/animeshbasak/Paarth',
    url: 'github.com/animeshbasak/Paarth',
    badge: 'P',
    live: true,
    status: 'v4.1.0 · Router public (MIT) · Assistant, phone and watch apps local',
    video: 'paarth-demo',
    single: true,
    alt: "PAARTH demo: ask once in Claude Code and it prints its routing plan, a git push --force stops and asks first, the cost guard checks a free local model before switching, Paarth One keeps a request private on the machine, and PAARTH Agent plans, reads, verifies and saves a note to Obsidian.",
    description:
      'One AI system, now one codebase. The router is open source: ask once in Claude Code, Cursor or Copilot and PAARTH routes the workflow, keeps context between sessions, stops risky commands to ask you first, and can switch to a free local model when you near your limit. The assistant, formerly FRIDAY and PAARTH Agent, now lives in the same repo and runs on my Mac: plan, act, verify, with every model call going through one local gateway (Anthropic, Groq or Ollama). Added in November 2026: a phone app I add to the Home Screen, with chat, a voice mode transcribed on the Mac by Whisper, and full access behind PIN approvals; an Apple Watch app on the same conversations; and live Mac stats with keep-awake control through Trinetra. The router is public under MIT; the assistant and the apps run locally and are not public yet.',
    tags: ['Claude Code', 'Routing Brain', 'Python', 'Ollama', 'Voice', 'watchOS'],
  },
  {
    id: 'trinetra',
    name: <>Trine<em>tra</em></>,
    href: 'https://trinetra.animeshbasak.com',
    url: 'trinetra.animeshbasak.com',
    badge: 'T',
    live: true,
    status: 'v0.1 · Public · MIT',
    video: 'trinetra-demo',
    single: true,
    alt: "Trinetra's own demo: Claude is two hours into a task, the lid closes and the work carries on, the menu shows what each agent did along with CPU, GPU, heat and power, and when the work is done the Mac sleeps.",
    description:
      'A free, open-source macOS menu bar app and CLI. Remote Control only works while the Mac is awake, so Trinetra holds it awake, lid closed and on battery included, exactly while Claude Code, Codex, Gemini CLI or Cursor is working, then lets it sleep. The menu lists every agent and what it is doing right now, sums up what each one did and estimates the battery saved. New switch-on modules add a system monitor (CPU, GPU, memory, heat, power and the CPU each agent uses) and health alerts, with a full Mac toolkit on the way. No telemetry, MIT. Paired with PAARTH, I can check the Mac\'s heat and battery and keep it awake from my phone.',
    tags: ['Swift', 'SwiftUI', 'Agent Hooks', 'CLI', 'System Monitor'],
  },
  {
    id: 'firetv',
    name: <>Lu<em>men</em></>,
    url: 'Lumen · Fire TV home screen · built on dumbtv',
    badge: 'L',
    live: true,
    status: 'In Daily Use · Early access · Built on dumbtv (MIT)',
    video: 'glass-demo',
    single: true,
    alt: 'Lumen demo on a TV (recorded when it was called Glass): the home screen with every app on one glass row, a search for horror across every app, the Tonight genre wheel landing on a film, the Ambient screen with time, sun, weather, air and crypto, and the phone remote with the assistant.',
    description:
      "A calm, ad-free home screen for my Fire TV, built on the open-source dumbtv, which strips Amazon's ads and tracking without rooting. Lumen, formerly Glass, adds a frosted-glass home whose light follows the time of day, one search that looks inside every streaming app and opens Netflix, Prime Video or JioHotstar straight to the title, and Tonight, a genre wheel for picking what to watch. Picks learn what I watch, and that profile stays on the TV. An always-on Ambient screen shows the weather, air quality and crypto; my phone becomes the remote with a QR code and plays music from YouTube; and Paarth, a Claude assistant, finds a title from a description and opens it in the right app. From the remote it also sends tasks to Claude Code and Codex on my Mac.",
    tags: ['Java', 'Fire OS', 'Claude', 'Agents'],
  },
  {
    id: 'insanemesh-clips',
    name: <>InsaneMesh <em>Clips</em></>,
    href: 'https://www.youtube.com/@insanemesh',
    url: 'youtube.com/@insanemesh',
    badge: '▶',
    live: true,
    status: 'Live · YouTube Shorts · Runs on my Mac',
    video: 'insanemesh-clips-demo',
    single: true,
    alt: 'InsaneMesh Clips demo: the channel title card, the InsaneMesh HQ dashboard showing the research, create, edit and upload bots for the GTA 6 clipping track, the four pipeline steps from a live stream to a finished Short, and an agent judging each clip before it is posted.',
    description:
      'A GTA 6 Shorts channel run by a crew of agents on my Mac. A research bot finds moments in trending streams, a create bot picks the window and writes the hook, and an edit bot renders the Short with my own free, local renderer: it finds the facecam and stacks it over the gameplay, burns in word-by-word captions with faster-whisper, and bleeps swearing in English and Hindi. An upload bot posts it, pins a comment and feeds what got views back into the rules. InsaneMesh HQ, a live dashboard, shows every bot across all my tracks. Quality over volume: an agent judges each clip before it goes out.',
    tags: ['Python', 'Agents', 'faster-whisper', 'ffmpeg', 'Claude'],
  },
  {
    id: 'paarth-trader',
    name: <>PAARTH-<em>TRADER</em></>,
    url: 'paarth-trader · in development',
    badge: '₹',
    live: false,
    status: 'In Development · Paper money only',
    video: 'paarth-trader-demo',
    single: true,
    alt: 'PAARTH-TRADER demo on sample data: the desk plans one trade with its stop and target, the risk check says PASS, the Time Machine replays it 10,000 times as a simulation, and a paper order ticket waits for a yes.',
    description:
      'A local-first trading research lab that runs on paper money. A desk of eleven Claude skills does what a trader would: scan thousands of charts, time the entry, set the stop and target, size the position, check it against risk limits, replay the trade 10,000 times in a Time Machine, then write the order as a plain ticket that waits for my yes. Others watch the news and SEC filings, read earnings and track the trades members of Congress disclose. Paper books for Indian stocks, options and crypto run every session against a go/no-go scorecard written before any result came in. Nothing goes live unless a book passes it.',
    tags: ['Python', 'Claude Skills', 'Multi-agent', 'Next.js'],
  },
  {
    id: 'lakshya',
    name: <>Lakshya <em>Hub</em></>,
    url: 'lakshya-hub · personal beta',
    badge: 'L',
    live: false,
    status: 'Personal Beta · Running Locally',
    video: 'lakshya-demo',
    single: true,
    alt: 'Lakshya Hub demo on sample data: import a résumé, see which employer sources were checked, keep stale postings off the shortlist, review a draft backed by evidence from the résumé, save the PDF, and move the application to interview.',
    description:
      'From résumé to application in one place. Import a résumé and Lakshya Hub searches employer career boards for you, shows exactly which sources it checked, and keeps stale postings off the shortlist. Pick a role and it prepares a tailored draft with every claim linked to evidence, which you review before exporting a PDF. Then track each application through interviews and offers. Your data stays on your machine. Public launch is next.',
    tags: ['Next.js', 'TypeScript', 'Résumé Import', 'Local-first'],
  },
  {
    id: 'pacekeeper',
    name: <>Pace<em>keeper</em></>,
    url: 'pacekeeper · in development',
    badge: 'P',
    live: false,
    status: 'In Development · Mac beta · Concept screens',
    video: 'pacekeeper-demo',
    single: true,
    alt: 'Pacekeeper concept design screens, marked as concept: the Mac menu bar panel showing which agent runs out first and when, the iPhone Now and Ahead screens with a run-out forecast for each agent, the Coach screen with copyable fixes, the Crew screen, and the mascot crew whose moods follow pace.',
    description:
      'Never hit your AI limit again. Pacekeeper shows how much limit each AI coding agent has left, which one runs out first and when, and a coach that spots wasteful habits in your own logs and hands you a prompt to copy. An original mascot crew, one per agent, changes mood with your pace. The first release is a free Mac menu bar beta for Claude Code, with a warning before you hit the limit; logs and prompts never leave the Mac. iPhone, Apple Watch, Android and Windows come later. In development; the screens shown are concept designs, and it is not affiliated with any AI provider.',
    tags: ['SwiftUI', 'macOS', 'Kotlin', 'Supabase', 'Claude Code'],
  },
  {
    id: 'parchapedia',
    name: <>Parcha<em>Pedia</em></>,
    url: 'parchapedia · in development',
    badge: 'प',
    live: false,
    status: 'In Development · Free · iOS and Android',
    video: 'parchapedia-demo',
    single: true,
    alt: 'ParchaPedia demo with real app screens and sample data: choose English or Hindi, scan a paper from Today, confirm a medicine line read from a prescription, find a lab report in Records, and pick a city in Hospitals.',
    description:
      'A free, private app for keeping a family\'s medical papers on the phone: prescriptions, lab reports, scans, discharge summaries and bills. It reads printed papers on the phone itself and fills in medicines and dates, but nothing is saved until you confirm, and anything it is not sure of is left empty. It also keeps medicine reminders, a visit summary and an offline hospital finder built from CGHS lists for eight cities. Everything stays on the device in an encrypted database, with no account, no ads and no medical advice, in Hindi and English. In development, with 900+ automated tests; not in the stores yet.',
    tags: ['React Native', 'Expo', 'TypeScript', 'SQLCipher', 'On-device OCR', 'Hindi'],
  },
  {
    id: 'moolu',
    name: <>Moo<em>lu</em></>,
    url: 'moolu · working name · in development',
    badge: 'M',
    live: false,
    status: 'Paused · Pre-beta build done · Working name',
    video: 'moolu-demo',
    single: true,
    alt: 'Moolu concept design screens, marked as concept: the welcome screen with its mascot, choosing how to bring in your numbers, the privacy promises, and the lock screen with the mascot asleep at night.',
    description:
      'A private, offline debt-freedom coach for iOS and Android: track loans, credit cards and EMIs and get a plan to pay them off, with a mascot whose mood follows your money health. It reads a screenshot, a PDF statement or a spreadsheet on the phone itself, and you check every number before it is saved. No bank login, no SMS reading, no ads, no loan offers. Built with Expo, React Native and TypeScript on an encrypted on-device database, with a property-tested finance engine that follows India\'s card EMI rules, in English and Hindi, and 1,100+ automated tests. The pre-beta build is code-complete and paused while I finish insaneFit; it is not on a phone yet, the screens shown are concept designs and Moolu is a working name.',
    tags: ['React Native', 'Expo', 'TypeScript', 'SQLCipher', 'On-device OCR', 'Property tests'],
  },
  {
    id: 'insanefit',
    name: <>insane<em>Fit</em></>,
    href: 'https://insanefit.in',
    url: 'insanefit.in',
    badge: 'i',
    live: false,
    status: 'In Development · Beta build on my iPhone',
    video: 'insanefit-demo',
    single: true,
    alt: 'insaneFit concept screens, marked as in development: a Today view with training, food and progress, logging a bench press set with a rest timer, adding a meal toward protein and calorie targets, sessions per week, and a 20-minute plan offered on a low-energy evening.',
    description:
      'A private, offline fitness and food app for iPhone and Android that I am building on my own. A signed beta build runs on my iPhone today: workout logging with supersets, drop sets and a rest timer; food logging by typing, repeating a meal or taking a photo that is recognised on the phone itself; GPS runs with a Lock Screen Live Activity that survive the app being closed; reminders and alarms for the gym, meals, water and medicines; and a body figure that lights up the muscles you trained. Data stays on the device in an encrypted database, with no account, no server and no analytics, and the code carries 5,500+ automated tests. Not in the stores yet; the screens shown here are concept designs.',
    tags: ['iPhone', 'Android', 'React', 'Capacitor', 'SQLCipher', 'On-device ML'],
  },
  {
    id: 'rahasya-katha',
    name: <>Rahasya Katha <em>Kosh</em></>,
    url: 'rahasya katha kosh · in production',
    badge: 'र',
    live: false,
    status: 'In Production · Episode 1 · AI-generated',
    video: 'rahasya-demo',
    single: true,
    alt: 'Rahasya Katha Kosh demo, AI-generated and marked in production: the series logo, cinematic stills of Shiva and Sati at Kailash, Kali and a yajna, an animated shot of Vishnu resting on Shesha from episode 1, and the seven-step agent pipeline that ends with my approval.',
    description:
      'A Hindi YouTube and Instagram series that tells rarely heard stories from Indian scripture, made with AI and a crew of agents. Each story moves through research, script, fact-check and a sensitivity review, then visuals, edit and packaging, and nothing is published without my approval. Every character has one locked face for the whole channel, every frame is approved as a still first, and only then is it animated with a motion-only prompt so the pose cannot drift. Where texts disagree, each one\'s answer is shown side by side. The first episode is in production.',
    tags: ['AI Video', 'Agents', 'Python', 'ffmpeg', 'Hindi'],
  },
]

const BADGE_STYLE: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'var(--red)',
  color: 'var(--bg)',
}

export default function Lab() {
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const card = e.currentTarget
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
  }, [])

  // One visible control pauses every prototype loop (they run 8 s); the choice is remembered.
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    try { setPaused(localStorage.getItem('lab-motion') === 'paused') } catch { /* default: playing */ }
  }, [])
  const toggleMotion = () => {
    const next = !paused
    setPaused(next)
    try { localStorage.setItem('lab-motion', next ? 'paused' : 'playing') } catch { /* this visit only */ }
  }

  return (
    <section id="projects" className={styles.lab}>
      <div className="section-label">
        <span className="num">02</span>
        <span>——</span>
        <span>ACTIVE LAB</span>
        <span className="line" />
        <span className="tag">[EXP-ACTIVE]</span>
        <button type="button" className={styles['motion-toggle']} onClick={toggleMotion} aria-pressed={paused}>
          {paused ? '▸ Play videos' : '❚❚ Pause videos'}
        </button>
      </div>

      <motion.div
        className={styles.grid}
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        {PROJECTS.map((p, i) => {
          const lastAlone = i === PROJECTS.length - 1 && PROJECTS.length % 2 === 1
          const body = (
            <>
              <MockScreen url={p.url} favicon={<span style={BADGE_STYLE}>{p.badge}</span>} media>
                <LabVideo name={p.video} label={p.alt} paused={paused} single={p.single} />
              </MockScreen>
              <div className={styles['card-content']}>
                <div className={styles['card-header']}>
                  <span className={styles['card-id']}>EXP-{String(i + 1).padStart(3, '0')}</span>
                  <span className={`${styles['status-badge']} ${p.live ? styles['status-live'] : styles['status-building']}`}>
                    <span className={styles['status-dot']} />
                    {p.status}
                  </span>
                </div>
                <div className={styles['card-name']}>{p.name}</div>
                <div className={styles['card-desc']}>{p.description}</div>
                <div className={styles['card-stack']}>
                  {p.tags.map((t) => (
                    <span key={t} className={styles['stack-tag']} data-hover>{t}</span>
                  ))}
                </div>
              </div>
            </>
          )
          const style: React.CSSProperties = { color: 'inherit', display: 'block', ...(lastAlone ? { gridColumn: '1 / -1' } : {}) }
          return p.href ? (
            <motion.a
              key={p.id}
              id={`lab-${p.id}`}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.card}
              style={{ ...style, textDecoration: 'none' }}
              variants={fadeUp}
              onMouseMove={handleMouseMove}
              data-hover
            >
              {body}
            </motion.a>
          ) : (
            <motion.div
              key={p.id}
              id={`lab-${p.id}`}
              className={styles.card}
              style={style}
              variants={fadeUp}
              onMouseMove={handleMouseMove}
            >
              {body}
            </motion.div>
          )
        })}
      </motion.div>
    </section>
  )
}
