"""Check that a résumé PDF reads cleanly for applicant tracking systems.

Reads the file with three different text extractors and checks the same things in each.
Run: python3 docs/resume/check_ats.py public/resume.pdf
"""
import re
import subprocess
import sys

import pdfplumber
from pdfminer.high_level import extract_text
from pypdf import PdfReader

path = sys.argv[1]
texts = {
    'pdftotext': subprocess.run(['pdftotext', '-raw', path, '-'], capture_output=True, text=True, check=True).stdout,
    'pypdf': '\n'.join(p.extract_text() for p in PdfReader(path).pages),
    'pdfminer': extract_text(path),
}
SECTIONS = ['PROFESSIONAL SUMMARY', 'SKILLS', 'WORK EXPERIENCE', 'PROJECTS', 'EDUCATION']
JOBS = [('Lead Engineer', 'Jun 2025 - Present', 'Airtel Digital'), ('Senior Software Engineer II, Frontend', 'Jul 2024 - May 2025', 'MakeMyTrip'),
        ('Software Engineer', 'Oct 2021 - Jun 2024', 'Paytm'), ('Frontend Developer', 'Jan 2021 - Oct 2021', 'Sparklin'), ('Systems Engineer', 'Dec 2018 - Jan 2021', 'Infosys')]
# What current lead and senior frontend job posts ask for, limited to what he has done.
WORDS = ['React', 'TypeScript', 'JavaScript', 'ES6', 'Next.js', 'React Native', 'Angular', 'Redux', 'State Management', 'HTML5', 'CSS3', 'Responsive', 'Design Systems',
         'Component Libraries', 'Accessibility', 'Micro-frontends', 'Module Federation', 'SSR', 'Core Web Vitals', 'Lighthouse', 'REST API', 'BFF', 'Node.js', 'Java', 'Spring Boot',
         'Jest', 'React Testing Library', 'CI/CD', 'Jenkins', 'Docker', 'Sentry', 'HLD/LLD', 'mentor', 'code reviews', 'MCP', 'LLM', 'RAG']
PROJECTS = ['insaneFit', 'Moolu', 'ParchaPedia', 'PAARTH', 'Trinetra', 'Baaki', 'Lakshya Hub', 'Lumen', 'PAARTH-TRADER']
# Internal names, and work that must stay out.
BANNED = ['Gen4', 'BEFE', 'PageSpace', 'App-Artist', 'Client Gateway', 'chatbot', 'conversational', 'SHC-', 'MYAIR', 'cancellations a month', 'COCP', 'SKYC']
bad = []
for name, raw in texts.items():
    t = re.sub(r'\s+', ' ', raw)
    at = [t.find(s) for s in SECTIONS]
    if -1 in at or at != sorted(at): bad.append(f'{name}: section order {at}')
    for pat in (r'animeshsbasak@gmail\.com', r'\+91-9971340719', r'linkedin\.com/in/animeshbasak', r'github\.com/animeshbasak'):
        if not re.search(pat, t): bad.append(f'{name}: missing {pat}')
    for title, dates, org in JOBS:
        if not re.search(re.escape(title) + r'.{0,30}?' + org + r'.{0,60}?' + re.escape(dates), t): bad.append(f'{name}: {title} / {dates} / {org} do not stay together')
    bad += [f'{name}: missing word {w}' for w in WORDS + PROJECTS if w.lower() not in t.lower()]
    bad += [f'{name}: must not appear: {w}' for w in BANNED if w.lower() in t.lower()]
    odd = set(re.findall(r'[^\x20-\x7e\u2022]', t))
    if odd: bad.append(f'{name}: unusual characters {odd}')
with pdfplumber.open(path) as pdf:
    if len(pdf.pages) != 1: bad.append(f'{len(pdf.pages)} pages')
    if any(p.images for p in pdf.pages): bad.append('contains images')
print('\n'.join(bad) or f'OK: {len(texts)} readers, {len(SECTIONS)} sections, {len(JOBS)} jobs, {len(WORDS)} keywords, {len(PROJECTS)} projects')
sys.exit(bool(bad))
