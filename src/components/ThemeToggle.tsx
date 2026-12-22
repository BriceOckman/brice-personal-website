import { toggleTheme, useIsDark } from '../theme'
import Icon from './Icon'

export default function ThemeToggle() {
  const dark = useIsDark()
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      title="Dark mode"
      onClick={toggleTheme}
    >
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  )
}
