export type SkillId =
  | 'Python' | 'TypeScript' | 'SQL' | 'C++' | 'Java' | 'JavaScript' | 'Docker' | 'Node.js' | 'C#' | 'React' | 'Next.js' | 'FastAPI'
  | 'Tailwind' | 'Playwright' | 'Kubernetes' | 'AWS' | 'Azure' | 'Google Cloud' | 'PostgreSQL' | 'Supabase' | 'GitHub Actions'
  | 'Claude Code' | 'Codex review' | 'Agent skills' | 'CI guardrails'

/** A bullet, either plain text or a sentence with one link inside it. */
export type Point = string | { before: string; link: { label: string; url: string }; after: string }

export interface Role {
  id: string
  title: string
  start: { label: string; iso: string }
  end: { label: string; iso?: string }
  note?: string
  points: Point[]
  skills: SkillId[]
}

export interface Project {
  id: string
  name: string
  headline: string
  description: string
  tags: string[]
  skills: SkillId[]
  github?: string
  live?: { url: string; access?: string }
}

export interface Skill {
  name: string
  id?: SkillId
}

export const resumeUrl = '/brice-personal-website/resume.pdf'

export const nav = ['Experience', 'Projects', 'Research', 'Skills', 'About', 'Contact']

export const hero = {
  headline: "Howdy, I'm Brice.",
  intro:
    "I study computer science at Texas A&M and graduate in December 2027. I work remotely as a Forward Deployed Engineer at Mouser, where I interned before. I was a research assistant at Texas A&M and co-authored an IEEE CCNC 2026 paper. On my own time, I build projects like Programmy and Bytez, and I make games. Outside of work and school, I like volleyball, rock climbing, and bowling.",
  cta: 'See my projects',
  contactCta: 'Get in touch',
}

export const outsideWork =
  'I play volleyball, rock climb, and bowl. I also listen to live jazz at a club in Austin, and sometimes I spend a day at a theme park with my family. I like building side projects and games, so I still spend some of my free time coding.'

export const links = {
  github: 'https://github.com/BriceOckman',
  linkedin: 'https://www.linkedin.com/in/briceockman',
}

const paperUrl = 'https://ieeexplore.ieee.org/document/11366332'

export const roles: Role[] = [
  {
    id: 'fde',
    title: 'Forward Deployed Engineer, Mouser',
    start: { label: 'Nov 2026', iso: '2026-11' },
    end: { label: 'Present' },
    note: 'remote',
    points: [
      'Built the tool that answers \'what are we spending on AI, and is it working?\' across the entire org.',
      'I build with FastAPI, React and PostgreSQL.',
      'I deliver through CI/CD with Kubernetes and Azure.',
    ],
    skills: ['Python', 'TypeScript', 'SQL', 'FastAPI', 'React', 'PostgreSQL', 'Kubernetes', 'Azure'],
  },
  {
    id: 'intern',
    title: 'Software Engineer Intern, Mouser',
    start: { label: 'Jun', iso: '2026-06' },
    end: { label: 'Aug 2026', iso: '2026-08' },
    points: [
      'I built a React and FastAPI dashboard that brings 150+ GitLab repositories into one view. About 25 engineers adopted it, roughly a quarter to half of the engineers it was built for.',
      'It is still in use today.',
      'I built Model Context Protocol (MCP) servers.',
      'I presented to a global team of 100+ people.',
    ],
    skills: ['Python', 'TypeScript', 'SQL', 'React', 'FastAPI'],
  },
  {
    id: 'research-assistant',
    title: 'Undergraduate Research Assistant, Texas A&M',
    start: { label: 'May', iso: '2025-05' },
    end: { label: 'Aug 2025', iso: '2025-08' },
    points: [
      'I benchmarked three privacy methods for federated learning: client-side differential privacy (DP-SGD with Opacus), secure aggregation and homomorphic encryption (TenSEAL).',
      'I worked in PyTorch with the Fashion-MNIST dataset.',
      {
        before: 'The research led to an ',
        link: { label: 'IEEE CCNC 2026 paper', url: paperUrl },
        after: ' that I co-authored.',
      },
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
  points: ['Bachelor of Science in Computer Science'],
  skills: ['C++', 'Java', 'JavaScript', 'Node.js', 'Docker', 'AWS', 'Kubernetes'],
}

export const featured: Project = {
  id: 'pomo-buddy',
  name: 'Pomo-buddy',
  headline: 'Track time, raise a buddy.',
  description:
    "Pomo-buddy is a web app for tracking time and building habits. You can run a preset or custom timer, or log the time afterward. The minutes you track become experience points for an AI-generated buddy. You build streaks by meeting weekly goals. Friends can see each other's buddies. The app is live, but you need an invite to get past the Google sign-in page.",
  tags: ['React', 'TypeScript', 'Tailwind', 'FastAPI', 'PostgreSQL', 'Docker', 'Google Cloud Run'],
  skills: [
    'Python', 'TypeScript', 'SQL', 'React', 'FastAPI', 'Tailwind', 'Playwright', 'Docker', 'Google Cloud', 'PostgreSQL',
    'GitHub Actions', 'Claude Code', 'Codex review', 'Agent skills', 'CI guardrails',
  ],
  live: { url: 'https://pomo-buddy-583141025868.us-central1.run.app', access: 'invite-only' },
}

export const projects: Project[] = [
  {
    id: 'programmy',
    name: 'Programmy',
    headline: 'Coding practice made from your course PDFs.',
    description:
      'Programmy is an AI education app. It uses retrieval-augmented generation on Amazon Bedrock to create coding exercises from course material.',
    tags: ['Next.js', 'Amazon Bedrock', 'AWS S3', 'Tailwind'],
    skills: ['Next.js', 'AWS', 'Tailwind'],
    github: 'https://github.com/adavidryu/programmy.ai',
  },
  {
    id: 'bytez',
    name: 'Bytez',
    headline: 'Find the dish first.',
    description: 'Bytez is a dish-first iOS app. It has maps and a Supabase backend.',
    tags: ['SwiftUI', 'MapKit', 'Supabase'],
    skills: ['Supabase'],
    github: 'https://github.com/adavidryu/bytez',
  },
  {
    id: 'dont-forget',
    name: "Don't Forget to Remember",
    headline: 'A game built by a team of seven.',
    description: "It's made in Godot with C#.",
    tags: ['Godot', 'C#'],
    skills: ['C#'],
  },
  {
    id: 'marginalia',
    name: 'Marginalia',
    headline: 'Read, highlight, and study in one place.',
    description:
      "Marginalia is a desktop reading app for PDFs, web pages, and Word documents. You can highlight and annotate, ask questions about what you're reading, and turn highlights into Anki flashcards. You can also group course readings into folders, and each folder pools its notes and quizzes.",
    tags: ['Electron', 'JavaScript', 'pdf.js'],
    skills: [],
  },
  {
    id: 'personal-website',
    name: 'Personal website',
    headline: "You're already looking at it.",
    description:
      "I built this site with React and TypeScript and host it on GitHub Pages. It has a dark mode, and the chart below includes the hours I've spent on it.",
    tags: ['React', 'TypeScript', 'Vite', 'GitHub Pages'],
    skills: ['TypeScript', 'React', 'GitHub Actions', 'Claude Code', 'Codex review', 'Agent skills'],
    github: 'https://github.com/BriceOckman/brice-personal-website',
  },
]

interface Step {
  name: string
  text: string
  /** Shown under a step that sends the change back to be fixed and checked again. */
  repeat?: { action: string; until: string }
}

const shippingSteps: Step[] = [
  { name: 'Frame', text: 'I define the task. Claude restates it so I can catch misunderstandings early.' },
  { name: 'Design', text: 'I approve or reject the proposed design unless I delegate that decision.' },
  { name: 'Build', text: 'Claude Opus implements the change in a session linked to the repository.' },
  { name: 'Critique', text: 'GPT Astra independently reviews the work and challenges design decisions.' },
  { name: 'Check', text: "Claude runs the repository's local checks before pushing the change." },
  {
    name: 'Review',
    text: 'Codex reviews the PR for up to 3 rounds. Claude evaluates each comment against the evidence.',
    repeat: {
      action: 'Fix and re-check',
      until: 'Stop early if the review is clean or another round would add little.',
    },
  },
  { name: 'Ship', text: 'After review, we merge the change and verify it live, end to end.' },
]

export const howIBuild = {
  heading: 'How I build',
  intro:
    'I do most of my coding by directing AI agents. I write specs, challenge their designs, and review their output.',
  shipping: {
    heading: 'How a change ships',
    scope:
      'Muse coordinates the work, delegates tasks and verifies the result. This is my usual process for a feature; small edits skip some stages.',
    steps: shippingSteps,
  },
  chartHeading: 'My time directing Muse',
}

export const paper = {
  title:
    'A Unified Lightweight Benchmark for Privacy-Preserving Federated Learning in Cyber-Physical Systems',
  venue: 'I co-authored this IEEE CCNC 2026 paper.',
  summary:
    'Federated learning trains a shared model while data stays where it was created. The model updates can still leak information. At Texas A&M, I studied three privacy methods: differential privacy, secure aggregation and homomorphic encryption. I used Fashion-MNIST, a dataset of clothing images.',
  url: paperUrl,
}

/** The interactive diagram under the paper. It shows how each method works, not the paper's results. */
export const federated = {
  heading: 'Explore a privacy method',
  methods: [
    {
      id: 'dp',
      name: 'Differential privacy',
      status: 'Each device limits how much any one example can influence training and adds carefully calibrated noise before sending its update.',
    },
    {
      id: 'sa',
      name: 'Secure aggregation',
      status: 'Devices mask their updates so the aggregator can recover the combined result without reading individual contributions.',
    },
    {
      id: 'he',
      name: 'Homomorphic encryption',
      status: 'The aggregator combines encrypted updates, then decrypts the combined result.',
    },
  ],
  updates: 'Model updates',
  shared: 'Shared model',
  aggregator: 'Aggregator',
  drag: 'Drag to rotate',
  title: 'Federated learning diagram',
  description:
    'Six devices, each holding a clothing image, surround an aggregator. Devices train a shared model while keeping their original images local. They send model updates to the aggregator, which combines them and sends the shared model back to every device.',
  privacy: 'Raw images stay on each device.',
  note: 'Device count and timing are illustrative.',
} as const

const traced = (...ids: SkillId[]): Skill[] => ids.map((id) => ({ name: id, id }))

export const skillGroups: { group: string; skills: Skill[] }[] = [
  {
    group: 'Languages',
    skills: [
      ...traced('Python', 'Java', 'C++', 'C#', 'JavaScript', 'TypeScript', 'SQL'),
    ],
  },
  {
    group: 'Frameworks',
    skills: [
      ...traced('React', 'Next.js', 'Node.js'),
      ...traced('FastAPI', 'Tailwind', 'Playwright'),
    ],
  },
  {
    group: 'Infrastructure and data',
    skills: [
      ...traced('Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud'),
      ...traced('PostgreSQL', 'Supabase', 'GitHub Actions'),
    ],
  },
  {
    group: 'Agent harness',
    skills: [
      ...traced('Claude Code', 'Codex review', 'Agent skills', 'CI guardrails'),
    ],
  },
]

export const contact = {
  heading: "Let's talk",
  text: 'Email me, message me on LinkedIn, or look through my code on GitHub.',
  footer: 'Brice Ockman',
}
