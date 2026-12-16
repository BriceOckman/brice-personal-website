from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

pdfmetrics.registerFont(TTFont('Serif', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'))
pdfmetrics.registerFont(TTFont('Serif-Bold', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Serif-Italic', '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'))
pdfmetrics.registerFont(TTFont('Serif-BoldItalic', '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'))
pdfmetrics.registerFontFamily('Serif', normal='Serif', bold='Serif-Bold', italic='Serif-Italic', boldItalic='Serif-BoldItalic')

OUT = '/home/hatch/workspace/brice-personal-website/public/resume.pdf'
import os
os.makedirs(os.path.dirname(OUT), exist_ok=True)

W, H = LETTER
M = 0.52 * inch
CW = W - 2 * M

def st(name, **kw):
    base = dict(fontName='Serif', fontSize=9.35, leading=11.0, textColor='black', spaceAfter=0, spaceBefore=0)
    base.update(kw)
    return ParagraphStyle(name, **base)

name_s = st('name', fontSize=22, leading=24, alignment=TA_CENTER)
contact_s = st('contact', fontSize=9.3, leading=11, alignment=TA_CENTER)
head_s = st('head', fontName='Serif-Bold', fontSize=11.8, leading=13.2)
left_s = st('left')
left_b = st('leftb', fontName='Serif-Bold')
left_i = st('lefti', fontName='Serif-Italic')
right_b = st('rightb', fontName='Serif-Bold', alignment=TA_RIGHT)
right_i = st('righti', fontName='Serif-Italic', alignment=TA_RIGHT)
bullet_s = st('bullet', leftIndent=11, firstLineIndent=-8.5, spaceAfter=1.2)
proj_s = st('proj', fontName='Serif-Bold', spaceBefore=3.5, spaceAfter=0.5)

story = []
story.append(Paragraph('Brice Ockman', name_s))
story.append(Paragraph('Forward Deployed Engineer, Mouser &nbsp;\u00b7&nbsp; B.S. Computer Science, Texas A&amp;M, Dec 2027', contact_s))
story.append(Spacer(1, 1))
story.append(Paragraph('<link href="mailto:brice.ockman@gmail.com"><u>brice.ockman@gmail.com</u></link> &nbsp;|&nbsp; <link href="https://linkedin.com/in/briceockman"><u>https://linkedin.com/in/briceockman</u></link> &nbsp;|&nbsp; <link href="https://github.com/BriceOckman"><u>https://github.com/BriceOckman</u></link>', contact_s))

def heading(text, before=7):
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

heading('EXPERIENCE', before=8)
entry('Mouser', 'Nov 2026 - Present', 'Forward Deployed Engineer', 'Remote')
bullets([
    'Drove Development of a cloud-native analytics platform projected to support <b>$50K+ in annual software spend visibility</b>, enabling data-driven licensing and budgeting decisions.',
    'Implemented <b>CI/CD pipelines</b>, database migrations, <b>automated testing</b>, and containerized deployment strategies, <b>reducing deployment risk and increasing release velocity</b> by approximately <b>60%</b>.',
    'Designed and implemented a full-stack application using <b>FastAPI</b>, <b>React</b>, <b>PostgreSQL</b>, <b>Kubernetes</b>, and <b>Azure</b>, enabling near real-time visibility into engineering tooling utilization and software spend.',
    'Influenced technical and product strategy through <b>direct engagement with executives</b>, engineering leadership, and platform teams, balancing business priorities with <b>long-term architectural scalability</b>.',
])

entry('Mouser', 'Jun 2026 - Aug 2026', 'Software Engineer Intern', 'Mansfield, TX', before=3.5)
bullets([
    'Built and shipped a <b>React</b> + <b>FastAPI</b> developer dashboard unifying 150+ GitLab repositories (team ownership, deployment links, live health/version status), <b>adopted by ~25</b> engineers and replacing manual lookups across GitLab, ownership pages, and ArgoCD',
    'Designed backend polling with exponential backoff and in-app caching to <b>cut redundant GitLab/ArgoCD API calls</b>, and exposed all dashboard data through <b>API endpoints</b> and <b>MCP servers</b> for programmatic access',
    'Owned the project end-to-end as sole developer, containerizing it with Docker/Podman, deploying to production via ArgoCD and GitLab, and <b>presenting</b> the final product to a <b>100+ person global</b> team including the VP',
])

entry('Texas A&amp;M University', 'May 2025 - Aug 2025', 'Undergraduate Research Assistant', 'College Station, TX', before=3.5)
bullets([
    'Developed Python scripts and machine-learning frameworks (<b>PyTorch</b>) to build a testing environment for ML workflows, reducing setup time and enabling faster model validation',
    'Evaluated privacy-enhancing methods in federated learning-Differential Privacy, Secure Aggregation, and Homomorphic Encryption-by benchmarking them with PyTorch on the MNIST dataset, discovering that Secure Aggregation cut communication overhead by 25% while maintaining model accuracy',
    'Authored and presented a peer-reviewed <b>IEEE</b> paper on <b>applying generative AI</b> to improve privacy in federated learning, using PyTorch and GCP for experiments; the paper was accepted by IEEE and contributed new insights to the research community',
])

heading('EDUCATION')
entry('Texas A&amp;M University', 'Aug 2023 - Dec 2027', 'B.S. in Computer Science', 'College Station, TX')

heading('PROJECTS')

def project(title, items):
    story.append(Paragraph(title, proj_s))
    bullets(items)

project('Programmy | Next.js, Amazon Bedrock, AWS S3, Tailwind CSS &nbsp;<link href="https://github.com/adavidryu/programmy.ai"><u>GitHub</u></link>', [
    'Built an AI-powered edtech platform that ingests course PDFs from <b>AWS S3</b> and generates coding practice aligned with class material',
    'Engineered a <b>RAG</b> pipeline using <b>Amazon Bedrock</b> to retrieve relevant document context, ground outputs, and improve response reliability',
    'Developed adaptive difficulty with code tracing, code writing, and real-time help from a contextual LLM to support programming students',
])

project('Bytez | SwiftUI, MapKit, CoreLocation, Supabase &nbsp;<link href="https://github.com/adavidryu/bytez"><u>GitHub</u></link>', [
    'Built a dish-first <b>iOS</b> app with <b>MapKit</b> discovery and per-dish search so users pick what to order, not just where to eat',
    'Shipped <b>Supabase</b> end-to-end: Auth, <b>Postgres</b> for saved-reviews, and Storage for images with in-memory caching',
    'Generated per-dish snapshots: average rating, top tags, and latest photo from community reviews so users get a quick insight',
])

project("Don't Forget to Remember | Godot, C#", [
    'Developed and implemented core targeting systems in <b>C#</b> using <b>Godot</b>, enabling interaction logic between player, enemies, and robotic entities across multiple gameplay scenarios.',
    'Integrated and optimized 20+ sound effects and visual effects, improving player feedback and overall game immersion.',
    'Collaborated within a 7-person cross-functional team (3 developers, 1 project manager, 3 artists) to deliver gameplay features, ensuring alignment between technical systems and artistic design.',
])

heading('Skills', before=8)
bullets([
    '<b>Languages</b>: Python, Java, C++, C#, Javascript, TypeScript, SQL, HTML/CSS',
    '<b>Tool/Cloud</b>: Git, Docker, AWS, Vercel, RAG, AI Development, Kubernetes',
    '<b>Frameworks/Libraries</b>: React, Next.js, Node.js, Tailwind CSS, FastAPI',
    '<b>Database/Cloud</b>: PostgreSQL, Supabase, Firebase, SQL',
])

doc = SimpleDocTemplate(OUT, pagesize=LETTER, leftMargin=M, rightMargin=M, topMargin=0.36 * inch, bottomMargin=0.30 * inch,
                        title='Brice Ockman Resume', author='Brice Ockman')
doc.build(story)
print(OUT)
