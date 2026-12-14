import type { Project, Role, SkillGroup } from './types';

export const profile = {
  name: 'Brice Ockman',
  headline: 'I pull scattered systems into one clear view.',
  intro:
    "I'm Brice Ockman, a Forward Deployed Engineer at Mouser and a computer science student at Texas A&M, graduating December 2027.",
  github: 'https://github.com/BriceOckman',
  linkedin: 'https://linkedin.com/in/briceockman',
  email: 'brice.ockman@gmail.com',
  resume: '/brice-personal-website/resume.pdf',
  gridCaption:
    '150+ GitLab repositories, one dashboard. I built it as an intern at Mouser.',
};

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export const about: string[] = [
  "I'm studying computer science at Texas A&M in College Station and working remotely as a Forward Deployed Engineer at Mouser. My work runs from React interfaces and FastAPI services to Kubernetes and Azure.",
  'In 2025 I researched privacy in federated learning, which led to a co-authored paper at IEEE CCNC 2026. In 2026 I joined Mouser as an intern and built a dashboard that about 25 engineers adopted.',
];

export const roles: Role[] = [
  {
    id: 'mouser-fde',
    title: 'Forward Deployed Engineer',
    org: 'Mouser',
    period: 'Nov 2026 – Present',
    location: 'Remote',
    bullets: [
      'Working on a cloud-native analytics platform that gives visibility into $500K+ in annual software spend.',
      'Building with FastAPI, React, and PostgreSQL.',
      'Delivering through CI/CD with Kubernetes and Azure.',
    ],
    skills: ['python', 'typescript', 'react', 'fastapi', 'kubernetes', 'azure', 'postgresql', 'docker'],
  },
  {
    id: 'mouser-intern',
    title: 'Software Engineer Intern',
    org: 'Mouser',
    period: 'Jun – Aug 2026',
    location: 'Mansfield, TX',
    bullets: [
      'Built a React and FastAPI dashboard unifying 150+ GitLab repositories.',
      'Saw it adopted by about 25 engineers.',
      'Built MCP servers for programmatic access to the dashboard data.',
      'Presented the final product to a global team of 100+ people.',
    ],
    skills: ['python', 'typescript', 'react', 'fastapi', 'docker'],
  },
  {
    id: 'tamu-research',
    title: 'Undergraduate Research Assistant',
    org: 'Texas A&M University',
    period: 'May – Aug 2025',
    location: 'College Station, TX',
    bullets: [
      'Studied privacy in federated learning: differential privacy, secure aggregation, and homomorphic encryption.',
      'Benchmarked privacy-enhancing methods in PyTorch.',
      'Co-authored a paper accepted at IEEE CCNC 2026.',
    ],
    skills: ['python'],
  },
];

export const education = {
  org: 'Texas A&M University',
  degree: 'B.S. in Computer Science',
  period: 'Aug 2023 – Dec 2027',
  location: 'College Station, TX',
};

export const projects: Project[] = [
  {
    id: 'programmy',
    name: 'Programmy',
    headline: 'Coding practice made from your course PDFs.',
    description:
      'An AI education platform that ingests course PDFs from AWS S3 and uses a retrieval-augmented generation pipeline on Amazon Bedrock to generate coding practice aligned with class material, with adaptive difficulty and real-time help from a contextual LLM.',
    tags: ['Next.js', 'Amazon Bedrock', 'AWS S3', 'Tailwind CSS'],
    featured: true,
    skills: ['typescript', 'react', 'nextjs', 'tailwind', 'aws'],
  },
  {
    id: 'bytez',
    name: 'Bytez',
    headline: 'Find the dish first.',
    description:
      'A dish-first iOS app with MapKit discovery and per-dish search, so users pick what to order, not just where to eat. Supabase end to end: Auth, Postgres, and Storage.',
    tags: ['SwiftUI', 'MapKit', 'CoreLocation', 'Supabase'],
    skills: ['supabase', 'postgresql'],
  },
  {
    id: 'dont-forget',
    name: "Don't Forget to Remember",
    headline: 'A game built by a team of seven.',
    description:
      'Core targeting and interaction systems in C# with Godot, plus 20+ integrated sound and visual effects, built with a cross-functional team of developers, a project manager, and artists.',
    tags: ['Godot', 'C#'],
    skills: ['csharp'],
  },
  {
    id: 'load-balancer',
    name: 'Load Balancer',
    headline: 'Traffic routing in C++.',
    description:
      'A C++17 load balancer with dynamic server scaling, a firewall with CIDR and range rules, and switch routing between processing and streaming pools.',
    tags: ['C++'],
    href: 'https://github.com/BriceOckman/Load-Balancer',
    skills: ['cpp'],
  },
  {
    id: 'file-converter',
    name: 'file-converter',
    headline: 'A small tool for converting files.',
    description:
      'A Python desktop app with a Tkinter interface for converting between PDF, DOCX, PPTX, PNG, JPEG, and HEIC files.',
    tags: ['Python', 'Tkinter'],
    href: 'https://github.com/BriceOckman/file-converter',
    skills: ['python'],
  },
];

export const research = {
  title:
    'A Unified Lightweight Benchmark for Privacy-Preserving Federated Learning in Cyber-Physical Systems',
  venue: 'Co-authored. IEEE CCNC 2026.',
  summary:
    'Federated learning trains a shared model while data stays where it was created. The model updates can still leak information. At Texas A&M, I studied three defenses in PyTorch: differential privacy, secure aggregation, and homomorphic encryption.',
  caption: 'Updates travel. Raw data stays put.',
};

const traceable = new Set([
  'python', 'cpp', 'csharp', 'react', 'nextjs', 'fastapi', 'tailwind',
  'kubernetes', 'aws', 'azure', 'postgresql', 'supabase',
]);

function skill(id: SkillGroup['skills'][number]['id'], label: string) {
  return { id, label, traceable: traceable.has(id) };
}

export const skillGroups: SkillGroup[] = [
  {
    name: 'Languages',
    skills: [
      skill('python', 'Python'),
      skill('java', 'Java'),
      skill('cpp', 'C++'),
      skill('csharp', 'C#'),
      skill('javascript', 'JavaScript'),
      skill('typescript', 'TypeScript'),
      skill('sql', 'SQL'),
    ],
  },
  {
    name: 'Frameworks',
    skills: [
      skill('react', 'React'),
      skill('nextjs', 'Next.js'),
      skill('nodejs', 'Node.js'),
      skill('fastapi', 'FastAPI'),
      skill('tailwind', 'Tailwind'),
    ],
  },
  {
    name: 'Infrastructure and data',
    skills: [
      skill('docker', 'Docker'),
      skill('kubernetes', 'Kubernetes'),
      skill('aws', 'AWS'),
      skill('azure', 'Azure'),
      skill('postgresql', 'PostgreSQL'),
      skill('supabase', 'Supabase'),
    ],
  },
];
