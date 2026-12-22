import { links } from '../content/content'
import Icon, { type IconName } from './Icon'

type SocialName = Extract<IconName, 'github' | 'linkedin' | 'mail'>

const EMAIL = 'brice.ockman@gmail.com'

const SOCIAL: Record<SocialName, { href: string; label: string; title: string; external: boolean }> = {
  github: { href: links.github, label: 'Brice on GitHub (opens in a new tab)', title: 'GitHub', external: true },
  linkedin: { href: links.linkedin, label: 'Brice on LinkedIn (opens in a new tab)', title: 'LinkedIn', external: true },
  mail: { href: `mailto:${EMAIL}`, label: `Email Brice at ${EMAIL}`, title: 'Email', external: false },
}

/** Circular icon links to Brice's profiles and email, in the order given. */
export default function SocialLinks({ order, className }: { order: SocialName[]; className?: string }) {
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
