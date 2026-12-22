import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  contact, outsideWork, education, featured, hero, howIBuild, nav, paper,
  projects, roles, skillGroups, type Project, type Role, type SkillId,
} from './content/content'
import MuseTimeChart from './components/MuseTimeChart'
import SocialLinks from './components/SocialLinks'
import ThemeToggle from './components/ThemeToggle'
import { TypedHeadline, useReveal } from './motion'
import { useCurrentSection } from './useCurrentSection'
import { useInitialHash } from './useInitialHash'

const RESUME_URL = '/brice-personal-website/resume.pdf'

const navLinks = nav.map((label) => ({ label, id: label.toLowerCase() }))
const navIds = navLinks.map(({ id }) => id)

interface Usage {
  id: string
  label: string
}

const usages = (skill: SkillId): Usage[] => [
  ...[...roles, education].filter((r) => r.skills.includes(skill)).map((r) => ({ id: r.id, label: r.title })),
  ...[featured, ...projects]
    .filter((p) => p.skills.includes(skill))
    .map((p) => ({ id: p.id, label: p.name })),
]

function ExternalLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`}>
      {children}
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const current = useCurrentSection(navIds)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    // The open menu covers the page, so it closes when the visitor goes back to the page.
    const onLeave = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onLeave)
    document.addEventListener('focusin', onLeave)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onLeave)
      document.removeEventListener('focusin', onLeave)
    }
  }, [open])

  return (
    <header ref={header} className="site-header">
      <div className="header-bar wrap">
        <a className="brand" href="#top" onClick={() => setOpen(false)}>Brice Ockman</a>
        <button
          ref={button}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
        <nav id="site-nav" className={open ? 'open' : undefined} aria-label="Main">
          {navLinks.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
          <a
            className="resume-link"
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Resume (opens in a new tab)"
            onClick={() => setOpen(false)}
          >
            Resume
          </a>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const reveal = useReveal<HTMLElement>()
  return (
    <section
      ref={reveal.ref}
      id={id}
      className={`section wrap ${reveal.className}`}
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <div>{children}</div>
    </section>
  )
}

function UsedHere({ show }: { show: boolean }) {
  return show ? <span className="used">Used here</span> : null
}

function TimelineEntry({ role, match }: { role: Role; match: boolean }) {
  return (
    <li id={role.id} className={match ? 'entry match' : 'entry'}>
      <p className="dates">
        <time dateTime={role.start.iso}>{role.start.label}</time>
        {' – '}
        {role.end.iso ? <time dateTime={role.end.iso}>{role.end.label}</time> : role.end.label}
        {role.note && `, ${role.note}`}
      </p>
      <div>
        <h3>{role.title}</h3>
        <UsedHere show={match} />
        <ul>
          {role.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      </div>
    </li>
  )
}

function ProjectItem({ project, match, big }: { project: Project; match: boolean; big?: boolean }) {
  const className = ['project', big && 'featured', match && 'match'].filter(Boolean).join(' ')
  const links = [
    project.live && {
      href: project.live.url,
      place: 'live app',
      text: `View live app${project.live.access ? ` (${project.live.access})` : ''}`,
    },
    project.github && { href: project.github, place: 'on GitHub', text: 'View on GitHub' },
  ].filter((link) => !!link)
  const [mainLink] = links
  return (
    <article id={project.id} className={className}>
      <div>
        <h3>
          {mainLink ? (
            <ExternalLink href={mainLink.href} label={`${project.name} ${mainLink.place}`}>
              {project.name}
            </ExternalLink>
          ) : (
            project.name
          )}
        </h3>
        <UsedHere show={match} />
      </div>
      <div>
        <p className="headline">{project.headline}</p>
        <p>{project.description}</p>
        <ul className="tags" aria-label="Built with">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
        {links.length > 0 && (
          <p className="project-link">
            {links.map(({ href, text }) => (
              <ExternalLink key={href} href={href} label={`${text}: ${project.name}`}>{text}</ExternalLink>
            ))}
          </p>
        )}
      </div>
    </article>
  )
}

function FederatedDiagram() {
  return (
    <figure className="diagram">
      <svg viewBox="0 0 360 190" role="img" aria-labelledby="fl-title fl-desc">
        <title id="fl-title">Federated learning</title>
        <desc id="fl-desc">Three devices send protected model updates to one aggregator.</desc>
        {[10, 70, 130].map((y, i) => (
          <g key={y}>
            <rect x="1" y={y} width="110" height="44" rx="6" />
            <text x="56" y={y + 27}>Device {i + 1}</text>
            <path d={`M112 ${y + 22} L238 95`} />
          </g>
        ))}
        <rect className="hub" x="239" y="68" width="120" height="54" rx="6" />
        <text className="hub-text" x="299" y="100">Aggregator</text>
      </svg>
      <figcaption>{paper.caption}</figcaption>
    </figure>
  )
}

export default function App() {
  useInitialHash()
  const [selected, setSelected] = useState<SkillId | null>(null)
  const matches = (skills: SkillId[]) => selected !== null && skills.includes(selected)
  const found = selected ? usages(selected) : []

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div id="top" />
      <Header />

      <main id="main" tabIndex={-1}>
        <div className="hero-band">
          <div className="hero wrap">
            <figure className="headshot">
              <img
                src="/brice-personal-website/headshot.jpg"
                alt="Portrait of Brice Ockman in a navy suit and maroon tie"
                width={1206}
                height={804}
              />
            </figure>
            <div>
              <TypedHeadline text={hero.headline} />
              <p className="intro">{hero.intro}</p>
              <div className="actions">
                <a className="button" href="#projects">{hero.cta}</a>
                <a className="button outline" href="#contact">{hero.contactCta}</a>
                <a href={RESUME_URL} target="_blank" rel="noreferrer">
                  View resume
                </a>
              </div>
            </div>
          </div>
        </div>

        <Section id="experience" title="Experience">
          <ol className="timeline">
            {[...roles, education].map((role) => (
              <TimelineEntry key={role.id} role={role} match={matches(role.skills)} />
            ))}
          </ol>
        </Section>

        <Section id="projects" title="Projects">
          <ProjectItem project={featured} match={matches(featured.skills)} big />
          {projects.map((project) => (
            <ProjectItem key={project.id} project={project} match={matches(project.skills)} />
          ))}
        </Section>

        <Section id="how-i-build" title={howIBuild.heading}>
          <p>{howIBuild.intro}</p>
          <MuseTimeChart />
        </Section>

        <Section id="research" title="Research">
          <div className="paper">
            <h3><a href={paper.url} target="_blank" rel="noreferrer">{paper.title}</a></h3>
            <p className="venue">{paper.venue}</p>
            <p>{paper.summary}</p>
            <FederatedDiagram />
          </div>
        </Section>

        <Section id="skills" title="Skills">
          <p>Select a skill to see where I've used it.</p>
          {skillGroups.map(({ group, skills }) => (
            <div className="skill-group" key={group}>
              <h3>{group}</h3>
              <ul>
                {skills.map(({ name, id }) => (
                  <li key={name}>
                    {id ? (
                      <button
                        type="button"
                        aria-pressed={selected === id}
                        onClick={() => setSelected(selected === id ? null : id)}
                      >
                        {name}
                      </button>
                    ) : (
                      <span>{name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="used-in" aria-live="polite">
            {selected && (
              <>
                {selected} used in:{' '}
                {found.map((use, i) => (
                  <span key={use.id}>
                    {i > 0 && '; '}
                    <a href={`#${use.id}`}>{use.label}</a>
                  </span>
                ))}
              </>
            )}
          </p>
        </Section>

        <Section id="about" title="About">
          <h3 className="outside-work">Outside of work</h3>
          <p>{outsideWork}</p>
        </Section>

        <Section id="contact" title={contact.heading}>
          <p>{contact.text}</p>
          <SocialLinks order={['mail', 'linkedin', 'github']} className="contact-links" />
        </Section>
      </main>

      <footer className="wrap">{contact.footer}</footer>
    </>
  )
}
