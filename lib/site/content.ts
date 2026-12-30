// One source for the film and the pages: the facts live in the film's own data file.
import { work as rawWork, products as rawProducts, skills, writing } from '../../public/film/1/data.js'

export type Case = { name: string; status: string; why: string; now: string; did?: string[]; flow?: { name: string; steps: string[]; ends: string[] } }
export type Work = { id: string; name: string; role: string; dates: string; line: string; text: string; did: string[]; tags: string[]; cases?: Case[] }
export type Product = { id: string; name: string; kind: string; status: string; text: string; did: string[]; tags: string[]; link?: string[] }
const SLUG: Record<string, string> = { mmt: 'makemytrip', glass: 'lumen', lakshya: 'lakshya-hub' }
export const slugOf = (id: string) => SLUG[id] ?? id

type Extra = { title: string; description: string; h1: string; category?: string; os?: string; repo?: string; more?: { h: string; p?: string; list?: string[]; code?: string }[]; faq?: [string, string][]; posts?: string[] }

const workExtra: Record<string, Pick<Extra, 'title' | 'description' | 'h1'>> = {
  airtel: { title: 'Airtel Digital: leading frontend on the Airtel Thanks app', h1: 'Lead Engineer at Airtel Digital', description: 'How I lead 5 to 7 engineers on the Airtel Thanks app, used by 150M+ people a month: address change, Self-KYC and SIM journeys in React and React Native.' },
  mmt: { title: 'MakeMyTrip: faster hotel booking on the web', h1: 'Senior Software Engineer II at MakeMyTrip', description: 'Hotels booking on the PWA and desktop web, 5M+ sessions a month. Lighthouse performance from 6 to 8–9 with SSR tuning, LCP work and Module Federation.' },
  paytm: { title: 'Paytm: merchant journeys in React', h1: 'Software Engineer at Paytm', description: 'Merchant journeys for 3M+ active merchants: the move to React and micro-frontends, the Soundbox checkout and the merchant analytics dashboards.' },
  sparklin: { title: 'Sparklin: ICICI Bank internet banking', h1: 'Frontend Developer at Sparklin Innovations', description: 'Angular modules and reusable components for ICICI Bank’s internet banking platform, Nirvana, with a focus on usability and accessibility.' },
  infosys: { title: 'Infosys: banking software for ANZ Bank', h1: 'Systems Engineer at Infosys', description: 'React and Angular interface modules for ANZ Bank’s FINACLE platform, plus UI and API test automation with WebDriverIO and Postman.' },
}

const appExtra: Record<string, Extra> = {
  insanefit: {
    title: 'insaneFit: gym tracker and Indian food log, in beta', h1: 'insaneFit, a gym and Indian food tracker', category: 'HealthApplication', os: 'iOS, Android',
    description: 'A gym log and Indian food tracker for iPhone and Android, in beta. 415 exercises, food search in English, Hindi or Hinglish. No account, no ads.',
    faq: [['Does insaneFit understand Indian food?', 'Yes. You can search food in English, Hindi or Hinglish. When a value is an estimate, the app says so.'], ['Where is my health data kept?', 'On your phone. There is no account, no ads and no tracking.'], ['Can I use it today?', 'It is in beta. The website, insanefit.in, has the current state.']],
  },
  moolu: {
    title: 'Moolu: know what is left till payday, in development', h1: 'Moolu, a money app that starts from payday', category: 'FinanceApplication', os: 'iOS, Android',
    description: 'A personal finance app that reads bank statements and screenshots on the phone, then shows what is really left till payday. In development.',
    faq: [['How does Moolu read my statements?', 'It reads PDF statements and screenshots on the phone, and asks you before saving anything.'], ['Can I use it today?', 'Not yet. It is in development, Moolu is a working name, and today it runs on my own iPhone.']],
  },
  parchapedia: {
    title: 'ParchaPedia: family medical papers app, in development', h1: 'ParchaPedia, a home for a family’s medical papers', category: 'HealthApplication', os: 'iOS, Android',
    description: 'A free phone app, in development, that reads a family’s medical papers on the phone and files them by person, kind and doctor.',
  },
  baaki: {
    title: 'Baaki: a Claude Code usage limit tracker for Mac', h1: 'Baaki, a usage limit tracker for Claude Code', category: 'DeveloperApplication', os: 'macOS',
    description: 'A Mac menu bar app that reads Claude Code’s own limit data, forecasts when you will run out, and warns you at 70, 80 or 90%. Mac beta in development.',
    faq: [['How does Baaki know my Claude Code limit?', 'It reads the limit data Claude Code already keeps on your Mac, then forecasts when you will reach the limit at your current pace.'], ['Does it send my data anywhere?', 'No. Everything stays on the Mac.'], ['Is it made by Anthropic?', 'No. It is my own project and is not affiliated with Anthropic or any other AI provider.'], ['Can I use it today?', 'Not yet. The Mac beta is in development.']],
    posts: ['shipping-alone-with-ai-agents'],
  },
  trinetra: {
    title: 'Trinetra: keep your Mac awake while Claude Code works', h1: 'Trinetra keeps your Mac awake while AI agents work', category: 'DeveloperApplication', os: 'macOS 13 or later', repo: 'https://github.com/animeshbasak/trinetra',
    description: 'A free, open-source Mac app that keeps a MacBook awake, lid closed, while Claude Code, Codex, Gemini CLI or Cursor is working, then lets it sleep.',
    more: [
      { h: 'The problem', p: 'You start a long task in Claude Code, pick it up on your phone with Remote Control, close the lid and walk away. Then the MacBook sleeps and the session dies. Trinetra watches your agents through their own hooks and holds the Mac awake only while one is working.' },
      { h: 'Keep the Mac awake for one command', p: 'For builds and scripts without hooks, wrap the command. The Mac stays awake for exactly as long as it runs.', code: 'trinetra run -- ./train.sh' },
      { h: 'Safe by default', list: ['Stops at 10% battery, or when the Mac gets too hot.', 'A 12-hour cap.', 'Normal sleep comes back if the app quits, crashes or goes quiet for 2 minutes.'] },
    ],
    faq: [['How is it different from Amphetamine or caffeinate?', 'Those keep a Mac awake for a set time or until you stop them. Trinetra knows when your coding agents are working, and lets the Mac sleep 3 minutes after they finish. It also works on battery with the lid closed.'], ['Which agents does it support?', 'Claude Code, Codex, Gemini CLI and Cursor.'], ['Is it free?', 'Yes. It is open source under the MIT licence, with no telemetry. It is an early version, v0.1. There is no ready download yet, so you build it from source.']],
  },
  paarth: {
    title: 'PAARTH: open-source skill router for Claude Code', h1: 'PAARTH, a router and memory for Claude Code', category: 'DeveloperApplication', os: 'macOS, Linux', repo: 'https://github.com/animeshbasak/Paarth',
    description: 'An open-source layer for Claude Code, Cursor and Copilot. It picks the workflow, remembers your project, guards against risky commands and watches the cost.',
    more: [
      { h: 'What it does', list: ['Picks a workflow for the task from 56 skills, for example debugging, then tests, then a check.', 'Keeps decisions and corrections between sessions, and between tools.', 'In Claude Code, blocks commands such as rm -rf, force pushes and database drops before they run. Other tools get the same rules as instructions.', 'Shows daily spend, each figure marked measured or estimated, and can move to a free local model near a limit.'] },
      { h: 'Install', p: 'It needs no server and no account.', code: 'git clone https://github.com/animeshbasak/Paarth\nbash Paarth/install.sh' },
    ],
    faq: [['Which tools does PAARTH work with?', 'Claude Code, Cursor, Copilot, Gemini, Windsurf, Codex, Continue, Aider and Antigravity.'], ['Was it called something else before?', 'Yes. Earlier posts call it SuperAgent.'], ['Is it free?', 'Yes. The router is open source under the MIT licence. The assistant and its phone and watch apps are not public yet.']],
    posts: ['superagent-cost-aware-routing', 'shipping-alone-with-ai-agents'],
  },
  glass: {
    title: 'Lumen: an ad-free Fire TV home screen', h1: 'Lumen, an ad-free home screen for Fire TV', category: 'MultimediaApplication', os: 'Fire OS',
    description: 'A calm, ad-free Fire TV home screen built on the open-source dumbtv. One search looks inside every streaming app and opens the title directly.',
    faq: [['Does Lumen show ads?', 'No. It is a launcher with no ads: your apps, one search and what to watch tonight.'], ['Can I use it today?', 'It is in daily use on my own Fire TV and in early access.']],
  },
  lakshya: {
    title: 'Lakshya Hub: a job search workspace, in personal beta', h1: 'Lakshya Hub, from résumé to application in one place', category: 'BusinessApplication', os: 'Web',
    description: 'A job search workspace that checks employer career boards, drafts a tailored résumé with every claim linked to evidence, and tracks each application.',
  },
  'paarth-trader': {
    title: 'PAARTH-TRADER: a paper trading research lab', h1: 'PAARTH-TRADER, a trading lab that runs on paper money', category: 'FinanceApplication', os: 'macOS',
    description: 'A local-first trading research lab for paper money only. Claude skills scan, plan, size and risk-check each trade, and every order waits for my yes.',
    faq: [['Does it trade real money?', 'No. It is paper money only. Nothing goes live unless a book passes a scorecard written before any result came in.'], ['Is this trading advice?', 'No. It is my own research project.']],
  },
}

const SECONDS: Record<string, number> = {'baaki': 40, 'glass': 40, 'insanefit': 52, 'lakshya': 36, 'moolu': 50, 'paarth-trader': 36, 'paarth': 42, 'parchapedia': 46, 'trinetra': 40}
export const work = (rawWork as Work[]).map((w) => ({ ...w, slug: slugOf(w.id), path: `/work/${slugOf(w.id)}`, ...workExtra[w.id] }))
export const products = (rawProducts as Product[]).map((p) => ({ ...p, slug: slugOf(p.id), path: `/apps/${slugOf(p.id)}`, ...(appExtra[p.id] as Extra), seconds: SECONDS[p.id] }))
export { skills, writing }
export type WorkPage = (typeof work)[number]
export type AppPage = (typeof products)[number]
