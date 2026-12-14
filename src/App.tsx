import { useMemo, useState } from 'react';
import {
  about,
  education,
  navLinks,
  profile,
  projects,
  research,
  roles,
  skillGroups,
} from './content/content';
import type { SkillId } from './content/types';
import RepoGrid from './components/RepoGrid';
import FederatedDiagram from './components/FederatedDiagram';

function Section({
  id,
  title,
  wide,
  children,
}: {
  id: string;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="section" id={id} aria-labelledby={`${id}-heading`}>
      <div className="wrap section-inner">
        <div className="section-heading">
          <h2 id={`${id}-heading`}>{title}</h2>
        </div>
        <div className={wide ? 'section-body wide' : 'section-body'}>{children}</div>
      </div>
    </section>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SkillId | null>(null);

  const skillLabel = useMemo(() => {
    if (!selectedSkill) return null;
    for (const group of skillGroups) {
      const found = group.skills.find((s) => s.id === selectedSkill);
      if (found) return found.label;
    }
    return null;
  }, [selectedSkill]);

  const usedIn = useMemo(() => {
    if (!selectedSkill) return [];
    const names: string[] = [];
    for (const role of roles) {
      if (role.skills.includes(selectedSkill)) names.push(`${role.title}, ${role.org}`);
    }
    for (const project of projects) {
      if (project.skills.includes(selectedSkill)) names.push(project.name);
    }
    return names;
  }, [selectedSkill]);

  const toggleSkill = (id: SkillId) =>
    setSelectedSkill((current) => (current === id ? null : id));

  const isHighlighted = (skills: SkillId[]) =>
    selectedSkill !== null && skills.includes(selectedSkill);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="wrap">
          <a className="brand" href="#top">
            {profile.name}
          </a>
          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuOpen((open) => !open)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setMenuOpen(false);
            }}
          >
            Menu
          </button>
          <nav id="site-nav" className={menuOpen ? 'site-nav open' : 'site-nav'} aria-label="Site">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="main">
        <div className="hero" id="top">
          <div className="wrap hero-grid">
            <div>
              <h1>
                I pull scattered systems into <span className="accent">one clear view.</span>
              </h1>
              <p className="intro">{profile.intro}</p>
              <div className="hero-actions">
                <a className="button" href="#projects">
                  See my work
                </a>
                <a className="button secondary" href={profile.resume}>
                  Resume
                </a>
                <a className="text-link" href={profile.github}>
                  Brice on GitHub
                </a>
                <a className="text-link" href={profile.linkedin}>
                  Brice on LinkedIn
                </a>
              </div>
            </div>
            <RepoGrid caption={profile.gridCaption} />
          </div>
        </div>

        <Section id="about" title="About">
          {about.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </Section>

        <Section id="experience" title="Experience" wide>
          <ol className="timeline">
            {roles.map((role) => (
              <li
                key={role.id}
                className={isHighlighted(role.skills) ? 'timeline-entry highlighted' : 'timeline-entry'}
              >
                <p className="period">
                  <time>{role.period}</time> · {role.location}
                </p>
                <h3>
                  {role.title}, <span className="org">{role.org}</span>
                </h3>
                <ul>
                  {role.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                {isHighlighted(role.skills) && <span className="used-here">Used here</span>}
              </li>
            ))}
          </ol>
          <div className="education">
            <p className="period">
              <time>{education.period}</time> · {education.location}
            </p>
            <h3>
              {education.degree}, <span className="org">{education.org}</span>
            </h3>
          </div>
        </Section>

        <Section id="projects" title="Projects" wide>
          {projects
            .filter((project) => project.featured)
            .map((project) => (
              <article
                key={project.id}
                className={
                  isHighlighted(project.skills)
                    ? 'featured-project highlighted'
                    : 'featured-project'
                }
              >
                <h3>{project.name}</h3>
                <p className="project-headline">{project.headline}</p>
                <p>{project.description}</p>
                <ul className="tags" aria-label={`${project.name} technologies`}>
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                {isHighlighted(project.skills) && <span className="used-here">Used here</span>}
              </article>
            ))}
          <ul className="project-list">
            {projects
              .filter((project) => !project.featured)
              .map((project) => (
                <li
                  key={project.id}
                  className={
                    isHighlighted(project.skills) ? 'project-row highlighted' : 'project-row'
                  }
                >
                  <h3>{project.name}</h3>
                  <p className="project-headline">{project.headline}</p>
                  <p>{project.description}</p>
                  <ul className="tags" aria-label={`${project.name} technologies`}>
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  {project.href && (
                    <p>
                      <a className="project-link" href={project.href}>
                        {project.name} on GitHub
                      </a>
                    </p>
                  )}
                  {isHighlighted(project.skills) && <span className="used-here">Used here</span>}
                </li>
              ))}
          </ul>
        </Section>

        <Section id="research" title="Research" wide>
          <article className="paper-block">
            <h3>{research.title}</h3>
            <p className="paper-venue">{research.venue}</p>
            <p>{research.summary}</p>
            <FederatedDiagram caption={research.caption} />
          </article>
        </Section>

        <Section id="skills" title="Skills" wide>
          <p>Select a skill to see where I've used it.</p>
          <p className="skill-result" role="status" aria-live="polite">
            {selectedSkill && skillLabel ? (
              <>
                <strong>{skillLabel}</strong> — used in: {usedIn.join('; ')}.
              </>
            ) : (
              'No skill selected.'
            )}
          </p>
          {skillGroups.map((group) => (
            <div className="skill-group" key={group.name}>
              <h3>{group.name}</h3>
              <div className="skill-buttons">
                {group.skills.map((skill) =>
                  skill.traceable ? (
                    <button
                      key={skill.id}
                      type="button"
                      className="skill-button"
                      aria-pressed={selectedSkill === skill.id}
                      onClick={() => toggleSkill(skill.id)}
                    >
                      {skill.label}
                    </button>
                  ) : (
                    <span key={skill.id} className="skill-plain">
                      {skill.label}
                    </span>
                  ),
                )}
              </div>
            </div>
          ))}
        </Section>

        <Section id="contact" title="Let's talk">
          <p>Message me on LinkedIn, look through my code on GitHub, or send an email.</p>
          <ul className="contact-links">
            <li>
              <a href={profile.linkedin}>linkedin.com/in/briceockman</a>
            </li>
            <li>
              <a href={profile.github}>github.com/BriceOckman</a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
          </ul>
        </Section>
      </main>

      <footer className="site-footer">
        <div className="wrap">Brice Ockman, College Station, Texas</div>
      </footer>
    </>
  );
}
