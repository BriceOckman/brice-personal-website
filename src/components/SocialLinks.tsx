import type { ReactNode } from 'react'
import { links } from '../content/content'

type IconName = 'github' | 'linkedin' | 'mail'

/** Lucide-style paths, the same ones used on the sibling site's Icon component. */
const PATHS: Record<IconName, ReactNode> = {
  github: (
    <>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  mail: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
}

function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
}

const EMAIL = 'brice.ockman@gmail.com'

const SOCIAL: Record<IconName, { href: string; label: string; title: string; external: boolean }> = {
  github: { href: links.github, label: 'Brice on GitHub (opens in a new tab)', title: 'GitHub', external: true },
  linkedin: { href: links.linkedin, label: 'Brice on LinkedIn (opens in a new tab)', title: 'LinkedIn', external: true },
  mail: { href: `mailto:${EMAIL}`, label: `Email Brice at ${EMAIL}`, title: 'Email', external: false },
}

/** Circular icon links to Brice's profiles and email, in the order given. */
export default function SocialLinks({ order, className }: { order: IconName[]; className?: string }) {
  return (
    <ul className={['social-links', className].filter(Boolean).join(' ')}>
      {order.map((name) => {
        const { href, label, title, external } = SOCIAL[name]
        return (
          <li key={name}>
            <a
              className="social-link"
              href={href}
              aria-label={label}
              title={title}
              {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              <Icon name={name} />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
