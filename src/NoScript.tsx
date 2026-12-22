import { renderToStaticMarkup } from 'react-dom/server'
import Hero from './components/Hero'
import SocialLinks from './components/SocialLinks'
import { resumeUrl } from './content/content'

/** The page for visitors without JavaScript: the hero, finished, with links that work without scripts. */
export const noScriptHtml = () =>
  renderToStaticMarkup(
    <main>
      <Hero entering={false}>
        <a className="button" href={resumeUrl}>View resume</a>
        <SocialLinks order={['linkedin', 'github']} />
      </Hero>
    </main>,
  )
