export type SkillId =
  | 'Python' | 'C++' | 'C#' | 'React' | 'Next.js' | 'FastAPI'
  | 'Tailwind' | 'Kubernetes' | 'AWS' | 'Azure' | 'PostgreSQL' | 'Supabase'

export interface Role {
  id: string
  title: string
  start: { label: string; iso: string }
  end: { label: string; iso?: string }
  note?: string
  points: string[]
  skills: SkillId[]
}

export interface Project {
  id: string
  name: string
  headline: string
  description: string
  tags: string[]
  skills: SkillId[]
}

export interface Skill {
  name: string
  id?: SkillId
}

export const nav = ['About', 'Projects', 'Experience', 'Research', 'Skills', 'Contact']

export const hero = {
  headline: "Hi, I'm Brice. I pull scattered systems into one clear view.",
  intro:
    "I'm a computer science student at Texas A&M, graduating in December 2027, and a remote Forward Deployed Engineer at Mouser, where I previously interned. I've also been a research assistant at A&M and co-authored an IEEE CCNC 2026 paper. On my own time, I build projects like Programmy and Bytez, along with games. Outside of work and school, I'm into volleyball, rock climbing, and bowling.",
  cta: 'See my projects',
  contactCta: 'Get in touch',
}

export const outsideWork =
  'You might find me playing volleyball, rock climbing, bowling, catching live jazz at an Austin club, or spending a day at a theme park with my family. I also like building side projects and games, so some of my free time still ends up at the keyboard.'

export const links = {
  github: 'https://github.com/BriceOckman',
  linkedin: 'https://www.linkedin.com/in/briceockman',
}

export const about = [
  "I'm studying computer science at Texas A&M in College Station and working remotely as a Forward Deployed Engineer at Mouser. My work runs from React interfaces and FastAPI services to Kubernetes and Azure.",
  'In 2025 I researched privacy in federated learning, which led to a co-authored paper at IEEE CCNC 2026. In 2026 I joined Mouser as an intern and built a dashboard that about 25 engineers adopted.',
]

export const roles: Role[] = [
  {
    id: 'fde',
    title: 'Forward Deployed Engineer, Mouser',
    start: { label: 'Nov 2026', iso: '2026-11' },
    end: { label: 'Present' },
    note: 'remote',
    points: [
      'Working on a cloud-native analytics platform that gives visibility into $500K+ in annual software spend.',
      'Building with FastAPI, React and PostgreSQL.',
      'Delivering through CI/CD with Kubernetes and Azure.',
    ],
    skills: ['FastAPI', 'React', 'PostgreSQL', 'Kubernetes', 'Azure'],
  },
  {
    id: 'intern',
    title: 'Software Engineer Intern, Mouser',
    start: { label: 'Jun', iso: '2026-06' },
    end: { label: 'Aug 2026', iso: '2026-08' },
    points: [
      'Built a React and FastAPI dashboard unifying 150+ GitLab repositories.',
      'Saw it adopted by about 25 engineers.',
      'Built MCP servers.',
      'Presented to a global team of 100+ people.',
    ],
    skills: ['React', 'FastAPI'],
  },
  {
    id: 'research',
    title: 'Undergraduate Research Assistant, Texas A&M',
    start: { label: 'May', iso: '2025-05' },
    end: { label: 'Aug 2025', iso: '2025-08' },
    points: [
      'Studied privacy in federated learning: differential privacy, secure aggregation and homomorphic encryption.',
      'Worked in PyTorch and co-authored an IEEE CCNC 2026 paper.',
    ],
    skills: [],
  },
]

export const education: Role = {
  id: 'education',
  title: 'Education: Texas A&M University',
  start: { label: 'Aug 2023', iso: '2023-08' },
  end: { label: 'Dec 2027', iso: '2027-12' },
  note: 'College Station',
  points: ['B.S. Computer Science'],
  skills: [],
}

export const featured: Project = {
  id: 'programmy',
  name: 'Programmy',
  headline: 'Coding practice made from your course PDFs.',
  description:
    'An AI education app that uses retrieval-augmented generation on Amazon Bedrock to create coding exercises from course material.',
  tags: ['Next.js', 'Amazon Bedrock', 'AWS S3', 'Tailwind'],
  skills: ['Next.js', 'AWS', 'Tailwind'],
}

export const projects: Project[] = [
  {
    id: 'bytez',
    name: 'Bytez',
    headline: 'Find the dish first.',
    description: 'A dish-first iOS app with maps and a Supabase backend.',
    tags: ['SwiftUI', 'MapKit', 'Supabase'],
    skills: ['Supabase'],
  },
  {
    id: 'dont-forget',
    name: "Don't Forget to Remember",
    headline: 'A game built by a team of seven.',
    description: 'Made in Godot with C#.',
    tags: ['Godot', 'C#'],
    skills: ['C#'],
  },
  {
    id: 'marginalia',
    name: 'Marginalia',
    headline: 'Read, highlight, and study in one place.',
    description:
      'A desktop reading app for PDFs, web pages, and Word documents. Highlight and annotate, ask questions about what you are reading, and turn highlights into Anki flashcards, with course readings grouped into folders for pooled notes and quizzes.',
    tags: ['Electron', 'JavaScript', 'pdf.js'],
    skills: [],
  },
  {
    id: 'file-converter',
    name: 'file-converter',
    headline: 'A small tool for converting files.',
    description: 'A Python app with a Tkinter interface.',
    tags: ['Python', 'Tkinter'],
    skills: ['Python'],
  },
]

export const paper = {
  title:
    'A Unified Lightweight Benchmark for Privacy-Preserving Federated Learning in Cyber-Physical Systems',
  venue: 'Co-authored. IEEE CCNC 2026.',
  summary:
    'Federated learning trains a shared model while data stays where it was created. The model updates can still leak information. At Texas A&M, I studied three defenses in PyTorch: differential privacy, secure aggregation and homomorphic encryption.',
  caption: 'Updates travel. Raw data stays put.',
}

const traced = (...ids: SkillId[]): Skill[] => ids.map((id) => ({ name: id, id }))
const plain = (...names: string[]): Skill[] => names.map((name) => ({ name }))

export const skillGroups: { group: string; skills: Skill[] }[] = [
  {
    group: 'Languages',
    skills: [
      ...traced('Python'), ...plain('Java'), ...plain('C++'), ...traced('C#'),
      ...plain('JavaScript', 'TypeScript', 'SQL'),
    ],
  },
  {
    group: 'Frameworks',
    skills: [
      ...traced('React', 'Next.js'), ...plain('Node.js'),
      ...traced('FastAPI', 'Tailwind'),
    ],
  },
  {
    group: 'Infrastructure and data',
    skills: [
      ...plain('Docker'), ...traced('Kubernetes', 'AWS', 'Azure', 'PostgreSQL', 'Supabase'),
    ],
  },
]

export const contact = {
  heading: "Let's talk",
  text: 'Message me on LinkedIn, or look through my code on GitHub.',
  footer: 'Brice Ockman, College Station, Texas',
}
