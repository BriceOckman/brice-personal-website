import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import App from './App'
import { enableMotion, enableSmoothScroll } from './motion'
import './styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

enableMotion()
enableSmoothScroll()

// Rendered at once, so the sections exist before the page finishes loading. That is when the
// browser scrolls to the #section in the URL, or back to the old position after a reload or Back.
flushSync(() => {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
