"""Build the public resume (no phone number) at public/resume.pdf.

Private application copies are derived from this script with the phone
number added to the contact line; keep content changes here first.
"""
import os

from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

pdfmetrics.registerFont(TTFont('Serif', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'))
pdfmetrics.registerFont(TTFont('Serif-Bold', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Serif-Italic', '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'))
pdfmetrics.registerFont(TTFont('Serif-BoldItalic', '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'))
pdfmetrics.registerFontFamily('Serif', normal='Serif', bold='Serif-Bold', italic='Serif-Italic', boldItalic='Serif-BoldItalic')

OUT = '/home/hatch/workspace/brice-personal-website/public/resume.pdf'
os.makedirs(os.path.dirname(OUT), exist_ok=True)

W, H = LETTER
M = 0.52 * inch
CW = W - 2 * M


def st(name, **kw):
    base = dict(fontName='Serif', fontSize=10.0, leading=12.0, textColor='black', spaceAfter=0, spaceBefore=0)
    base.update(kw)
    return ParagraphStyle(name, **base)


name_s = st('name', fontSize=22, leading=24, alignment=TA_CENTER)
contact_s = st('contact', fontSize=9.4, leading=11.2, alignment=TA_CENTER)
head_s = st('head', fontName='Serif-Bold', fontSize=11.8, leading=13.2)
left_s = st('left')
left_i = st('lefti', fontName='Serif-Italic')
right_b = st('rightb', fontName='Serif-Bold', alignment=TA_RIGHT)
right_i = st('righti', fontName='Serif-Italic', alignment=TA_RIGHT)
bullet_s = st('bullet', leftIndent=11, firstLineIndent=-8.5, spaceAfter=1.4)
proj_s = st('proj', fontName='Serif-Bold', spaceBefore=4, spaceAfter=0.5)

story = []
story.append(Paragraph('Brice Ockman', name_s))
story.append(Paragraph(
    'Forward Deployed Engineer, Mouser &nbsp;\u00b7&nbsp; B.S. Computer Science, Texas A&amp;M, Dec 2027',
    contact_s))
story.append(Spacer(1, 1))
story.append(Paragraph(
    '<link href="mailto:brice.ockman@gmail.com"><u>brice.ockman@gmail.com</u></link>'
    ' &nbsp;|&nbsp; <link href="https://linkedin.com/in/briceockman"><u>linkedin.com/in/briceockman</u></link>'
    ' &nbsp;|&nbsp; <link href="https://github.com/BriceOckman"><u>github.com/BriceOckman</u></link>',
    contact_s))
story.append(Paragraph(
    '<link href="https://briceockman.github.io/brice-personal-website/">'
    '<u>briceockman.github.io/brice-personal-website</u></link>',
    contact_s))


def heading(text, before=8):
    story.append(Spacer(1, before))
    story.append(Paragraph(text, head_s))
    story.append(HRFlowable(width='100%', thickness=0.6, color='black', spaceBefore=1.5, spaceAfter=3.5))


def entry(org, date, role, loc, before=0):
    if before:
        story.append(Spacer(1, before))
    t = Table([
        [Paragraph(f'<b>{org}</b>', left_s), Paragraph(f'<b>{date}</b>', right_b)],
        [Paragraph(f'<i>{role}</i>', left_i), Paragraph(f'<i>{loc}</i>', right_i)],
    ], colWidths=[CW * 0.72, CW * 0.28])
    t.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    story.append(t)


def bullets(items):
    for it in items:
        story.append(Paragraph('&bull;&nbsp;&nbsp;' + it, bullet_s))


heading('EXPERIENCE')
entry('Mouser', 'Nov 2026 \u2013 Present', 'Forward Deployed Engineer', 'Remote')
bullets([
    'Lead development of a cloud-native analytics platform (FastAPI, React, PostgreSQL, Kubernetes, Azure) '
    'the tool that answers \'what are we spending on AI, and is it working?\' across the entire org, '
    'for licensing and budgeting decisions.',
    'Built CI/CD pipelines, database migrations, automated testing, and containerized deployments, '
    'increasing release velocity by approximately <b>60%</b> while reducing deployment risk.',
    'Partner with executives, engineering leadership, and platform teams on technical and product strategy, '
    'balancing business priorities with long-term architectural scalability.',
])

entry('Mouser', 'Jun 2026 \u2013 Aug 2026', 'Software Engineer Intern', 'Mansfield, TX', before=4)
bullets([
    'Built and shipped a React + FastAPI developer dashboard unifying <b>150+</b> GitLab repositories '
    '(team ownership, deployment links, live health/version status), adopted by '
    '<b>25\u201350% of its target engineering users (~25 engineers)</b> in place of manual lookups '
    'across GitLab, ownership pages, and ArgoCD; still in use today.',
    'Designed backend polling with exponential backoff and in-app caching to cut redundant GitLab/ArgoCD '
    'API calls; exposed dashboard data through API endpoints and MCP servers for programmatic access.',
    'Owned the project end-to-end as sole developer, containerizing with Docker/Podman and deploying to '
    'production via ArgoCD and GitLab; presented to a <b>100+ person</b> global team including the VP.',
])

entry('Texas A&amp;M University', 'May 2025 \u2013 Aug 2025', 'Undergraduate Research Assistant',
      'College Station, TX', before=4)
bullets([
    'Benchmarked privacy-enhancing methods for federated learning (differential privacy, secure aggregation, '
    'homomorphic encryption) in PyTorch on MNIST; secure aggregation cut communication overhead by '
    '<b>25%</b> while maintaining model accuracy.',
    'Co-authored a peer-reviewed <link href="https://ieeexplore.ieee.org/document/11366332">'
    '<u>IEEE CCNC 2026 paper</u></link> on privacy-preserving federated learning in cyber-physical systems.',
])

heading('EDUCATION')
entry('Texas A&amp;M University', 'Aug 2023 \u2013 Dec 2027', 'B.S. in Computer Science', 'College Station, TX')
story.append(Paragraph(
    'Relevant coursework: Data Structures &amp; Algorithms, Foundations of Software Engineering, '
    'Cloud Computing, Security Engineering, Honors Computer Organization, Programming Languages.', left_s))

heading('PROJECTS')


def project(title, items):
    story.append(Paragraph(title, proj_s))
    bullets(items)


project('Pomo-buddy | React, TypeScript, FastAPI, PostgreSQL, GCP Cloud Run &nbsp;'
        '<link href="https://pomo-buddy-583141025868.us-central1.run.app"><u>Live app</u></link>', [
    'Built and operate a full-stack time-tracking app with gamified AI-generated companions: '
    'Google sign-in with server-side sessions, session-based XP/levels computed from source data, '
    'and friend leaderboards; live in production with real users.',
    'Engineered AI image generation with per-account spend caps, CI with 340+ unit tests and a '
    '125-test Playwright end-to-end suite, and automated deploys via GitHub Actions to Cloud Run.',
])

project('Programmy | Next.js, Amazon Bedrock, AWS S3, Tailwind CSS &nbsp;'
        '<link href="https://github.com/adavidryu/programmy.ai"><u>GitHub</u></link>', [
    'Built an AI-powered edtech platform that ingests course PDFs from AWS S3 and generates coding '
    'practice aligned with class material.',
    'Engineered a RAG pipeline with Amazon Bedrock to retrieve relevant document context and ground '
    'outputs; added adaptive difficulty with code tracing, code writing, and contextual LLM help.',
])

project('Bytez | SwiftUI, MapKit, CoreLocation, Supabase &nbsp;'
        '<link href="https://github.com/adavidryu/bytez"><u>GitHub</u></link>', [
    'Built a dish-first iOS app with MapKit discovery and per-dish search, so users pick what to order, '
    'not just where to eat.',
    'Shipped Supabase end-to-end (Auth, Postgres for saved reviews, Storage for images with in-memory '
    'caching) with per-dish rating, tag, and photo snapshots.',
])


heading('TECHNICAL SKILLS')
bullets([
    '<b>Languages</b>: Python, TypeScript, JavaScript, Java, C++, C#, SQL, HTML/CSS',
    '<b>Frameworks</b>: React, Next.js, Node.js, FastAPI, Tailwind CSS, SwiftUI, Godot',
    '<b>Cloud, Data &amp; Tools</b>: AWS, GCP, Azure, Docker, Kubernetes, PostgreSQL, Supabase, Playwright, '
    'Git, GitLab, ArgoCD',
])

doc = SimpleDocTemplate(OUT, pagesize=LETTER, leftMargin=M, rightMargin=M,
                        topMargin=0.36 * inch, bottomMargin=0.30 * inch,
                        title='Brice Ockman Resume', author='Brice Ockman')
doc.build(story)
print(OUT)
