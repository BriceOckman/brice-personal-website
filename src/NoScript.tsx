import { renderToStaticMarkup } from 'react-dom/server'
import Hero from './components/Hero'
import SocialLinks from './components/SocialLinks'
import { howIBuild, resumeUrl, stages } from './content/content'

/** The page for visitors without JavaScript: the finished hero, with links that work without scripts, and the stages a change goes through. */
export const noScriptHtml = () =>
  renderToStaticMarkup(
    <main>
      <Hero entering={false}>
        <a className="button" href={resumeUrl}>View resume</a>
        <SocialLinks order={['linkedin', 'github']} />
      </Hero>
      <section className="section wrap">
        <h2>{howIBuild.shipping.heading}</h2>
        <ol>{stages.map(({ name, text }) => <li key={name}><strong>{name}</strong> {text}</li>)}</ol>
      </section>
    </main>,
  )
