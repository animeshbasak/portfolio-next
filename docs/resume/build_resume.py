"""Build the one-page résumé from the approved record.

Base: the résumé Atlassian shortlisted (29 Nov 2026). Airtel 2026 work: his own work
record, confirmed by him on 31 Dec 2026. No internal tool, script, ticket or repo names,
nothing that is not true, eSIM activation is not described as live for everyone, and the
chat-based Self-KYC work stays out (not in production).

Preview: python3 docs/resume/build_resume.py /tmp/resume.pdf
Site:    python3 docs/resume/build_resume.py --site   (writes public/*.pdf)

Kept easy for applicant tracking systems: one column, standard headings, real text,
one date format, no tables, icons or images. tests: docs/resume/check_ats.py
"""
from pathlib import Path
import shutil
import sys
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[2]
SITE = '--site' in sys.argv
if not SITE and len(sys.argv) < 2:
    sys.exit('Give an output path, or --site to replace the PDFs on the site')
OUT = ROOT / 'public' / 'resume-public.pdf' if SITE else Path(sys.argv[1])
COPIES = [ROOT / 'public' / 'resume.pdf', ROOT / 'public' / 'Animesh_Basak_Resume_2026.pdf'] if SITE else []

FONT_DIR = Path('/usr/share/fonts/truetype/liberation')
for name, file in [('Sans', 'LiberationSans-Regular.ttf'), ('Sans-Bold', 'LiberationSans-Bold.ttf'), ('Sans-Italic', 'LiberationSans-Italic.ttf'), ('Sans-BoldItalic', 'LiberationSans-BoldItalic.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / file)))
pdfmetrics.registerFontFamily('Sans', normal='Sans', bold='Sans-Bold', italic='Sans-Italic', boldItalic='Sans-BoldItalic')

W, H = letter
X = 40
WIDTH = W - 2 * X
INK = HexColor('#111111')
y = H - 34

c = canvas.Canvas(str(OUT), pagesize=letter)
c.setTitle('Animesh Basak - Lead Frontend Engineer - Résumé')
c.setAuthor('Animesh Basak')
c.setSubject('Lead Frontend Engineer | React, TypeScript, React Native, BFF')
c.setKeywords('Lead Frontend Engineer, React, TypeScript, JavaScript, Next.js, React Native, Micro-frontends, BFF')


def para(markup, size=8.3, lead=1.19, space=0.0, indent=0, bold=False, font=None):
    global y
    style = ParagraphStyle('p', fontName=font or ('Sans-Bold' if bold else 'Sans'), fontSize=size, leading=size * lead, textColor=INK, alignment=TA_LEFT)
    p = Paragraph(markup, style)
    _, h = p.wrap(WIDTH - indent, H)
    p.drawOn(c, X + indent, y - h)
    y -= h + space
    if y < 30:
        raise RuntimeError('Résumé runs past one page')


def heading(title):
    global y
    y -= 5
    para(f'<b>{title}</b>', 10.4, space=1.5)
    c.setLineWidth(0.7); c.setStrokeColor(INK); c.line(X, y, W - X, y)
    y -= 3.5


def bullet(markup):
    global y
    c.setFont('Sans', 8.3); c.setFillColor(INK); c.drawString(X + 1, y - 7.1, '•')
    para(markup, indent=7, space=0.6)


def role(title, dates, org):
    # Dates share the company line: right-aligned dates get split from the job by some readers.
    global y
    y -= 3
    para(f'<b>{title}</b>', 9.2, space=0.4)
    parts = org.split(' | ')
    para(' | '.join(parts[:2] + [f'<b>{dates}</b>'] + parts[2:]), 8.6, space=1)


para('<b>Animesh Basak</b>', 21, lead=1.1, space=1)
para('Lead Frontend Engineer | React, TypeScript, React Native | Frontend Architecture &amp; Performance', 10, space=1.5)
para('Delhi NCR, India | +91-9971340719 | <link href="mailto:animeshsbasak@gmail.com">animeshsbasak@gmail.com</link>', 8.3, space=0.5)
para('<link href="https://www.linkedin.com/in/animeshbasak">linkedin.com/in/animeshbasak</link> | <link href="https://github.com/animeshbasak">github.com/animeshbasak</link> | <link href="https://animeshbasak.com">animeshbasak.com</link>', 8.3, space=1)

heading('PROFESSIONAL SUMMARY')
para('Hands-on Lead Frontend Engineer with 8 years building consumer and merchant web and mobile products in telecom, travel and payments. Leads projects from technical design to production support. Builds reusable React and TypeScript UI and the backend-for-frontend (BFF) layer behind it, modernizes legacy frontends and improves performance and test coverage. Also builds AI tools and mobile apps.', space=1)

heading('SKILLS')
para('<b>Frontend:</b> React, TypeScript, JavaScript (ES6+), Next.js, React Native, Angular, State Management (Redux, Zustand), HTML5, CSS3/SCSS, Responsive Design, Design Systems, Component Libraries, Schema-Driven UI, Accessibility, Figma', space=0.6)
para('<b>Architecture &amp; Performance:</b> Frontend Architecture, Micro-frontends, Webpack Module Federation, Monorepos, HLD/LLD, Server-Side Rendering (SSR), Core Web Vitals (LCP), Lighthouse, Critical Rendering Path, Code Splitting, Bundle Optimization, Vite', space=0.6)
para('<b>BFF &amp; Backend:</b> REST APIs, BFF Design and Orchestration, Java, Groovy, Spring Boot, Node.js, Express, Python, SQL, PostgreSQL', space=0.6)
para('<b>AI:</b> Claude Code, Cursor, GitHub Copilot, Codex, Model Context Protocol (MCP), LLM APIs, RAG, Model Routing, Agentic Workflows, Ollama', space=0.6)
para('<b>Quality &amp; Delivery:</b> Jest, Vitest, React Testing Library, JUnit, WebDriverIO, Git, Jenkins CI/CD, GitHub Actions, Sentry, GrowthBook, Docker', space=1)

heading('WORK EXPERIENCE')
role('Lead Engineer', 'Jun 2025 - Present', 'Airtel Digital Ltd. | New Delhi, India')
bullet('Lead a squad of 5-7 engineers delivering React and TypeScript journeys across mobile web, desktop and React Native on Airtel Thanks (150M+ monthly active users). Author HLD/LLD, coordinate architect sign-off, mentor engineers and own final production code reviews.')
bullet('Led and built the Self-KYC (Know Your Customer) redesign for prepaid, postpaid and eSIM, replacing legacy flows with schema-driven UI and one common BFF for plans, number porting, OTP, selfie capture and orders. Shipped Phase 1 and verified Phase 2 fixes in production.')
bullet('Built physical-SIM Self-KYC from order and payment to SIM pairing and activation, then extended it to corporate-to-retail customers.')
bullet('Designed OTP-protected address correction so eligible in-flight orders can be updated without cancellation. Built the Java Spring Boot REST services for address updates, order validation and cancellation, with automated tests.')
bullet('Strengthened KYC security and privacy with data tokenization, document ID encryption, face-liveness checks and XSS protection.')
bullet('Wrote native iOS and Android modules for document upload in React Native, fixed OTP autofill and built a wallet UI with its BFF mapping.')
bullet('Own Jenkins CI/CD, GrowthBook staged rollouts, Superset dashboards and Sentry error monitoring, accountable for reducing P1 incidents.')
bullet('Connected Figma designs and API contracts to Cursor via MCP. Built an AI coding agent for Cursor and GitHub Copilot with planning gates and policy checks, plus guides for AI-assisted refactoring and JUnit tests.')
role('Senior Software Engineer II, Frontend', 'Jul 2024 - May 2025', 'MakeMyTrip India Pvt. Ltd. | Gurugram, India')
bullet('Improved Lighthouse performance and LCP on the hotel booking PWA and desktop web serving 5M+ monthly sessions. Tuned server-side rendering and the critical rendering path in a micro-frontend monorepo using Webpack Module Federation.')
bullet('Revamped the hotel booking PWA review page to match the native app and built a reusable pricing footer for multiple payment options. Owned MyPartner search and booking, including buy-now-pay-later gating.')
bullet('Fixed a production defect generating 1,000+ Sentry errors within 48 hours. Built reusable components that cut onboarding time by 30% while maintaining 90%+ test coverage using Jest, Vitest and React Testing Library.')
role('Software Engineer', 'Oct 2021 - Jun 2024', 'One97 Communications Ltd. (Paytm) | Noida, India')
bullet('Led migration of legacy Paytm for Business workflows to modular React for 3M+ active merchants, using Module Federation in a monorepo.')
bullet('Delivered self-serve EDC purchases and Business Profile updates. Improved Soundbox checkout, helping lift EDC device sales by 40%.')
bullet('Built dashboards as the merchant analytics point of contact, helping product teams improve merchant engagement metrics by 10-15%.')
role('Frontend Developer', 'Jan 2021 - Oct 2021', 'Sparklin Innovations | ICICI Bank (Nirvana) | Angular, accessible banking UI')
role('Systems Engineer', 'Dec 2018 - Jan 2021', 'Infosys Ltd. | ANZ Bank (FINACLE) | React, Angular, Postman, WebDriverIO')

heading('PROJECTS')
# All projects on the site (public/film/1/data.js), with the same status and tech.
for name, status, what, tech, link in [
    ('insaneFit', 'in beta', 'Gym and food app for iPhone and Android', 'React, Capacitor, Swift, Kotlin, SQLCipher, three.js', 'insanefit.in'),
    ('Moolu', 'in development', 'Personal finance app that reads statements', 'React Native, Expo, TypeScript, SQLCipher', 'moolu.animeshbasak.com'),
    ('ParchaPedia', 'in development', 'Medical records app', 'React Native, Expo, On-device OCR, SQLCipher', 'parchapedia.animeshbasak.com'),
    ('PAARTH', 'open source', 'Router for AI coding agents', 'Python, Claude Code, MCP, Ollama', 'github.com/animeshbasak/Paarth'),
    ('Trinetra', 'open source', 'macOS app that keeps a Mac awake while agents work', 'Swift, SwiftUI, CLI', 'trinetra.animeshbasak.com'),
    ('Baaki', 'in development', 'macOS menu bar app that forecasts when AI usage limits run out', 'SwiftUI, Rust', ''),
    ('Lakshya Hub', 'personal beta', 'Job search app that drafts tailored resumes and tracks applications', 'Next.js, TypeScript, LLM APIs', ''),
    ('Lumen', 'in daily use', 'Fire TV home screen with a Claude assistant, built on open-source dumbtv', 'Java, Fire OS, Claude', ''),
    ('PAARTH-TRADER', 'in development', 'Trading research lab that runs on paper money', 'Python, Next.js, Claude skills', ''),
]:
    para(f'<b>{name}</b> ({status}) | {what} | {tech}' + (f' | <link href="https://{link}">{link}</link>' if link else ''), space=0.6)

heading('EDUCATION')
para('<b>B.Tech, Computer Science and Engineering</b> | Inderprastha Engineering College, Delhi NCR | 2014 - 2018')

c.showPage()
c.save()
for copy in COPIES:
    shutil.copyfile(OUT, copy)
print(OUT, f'{y - 30:.0f}pt left above the bottom margin')
