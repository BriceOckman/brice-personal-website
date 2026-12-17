import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { enableMotion } from './motion'
import './styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

enableMotion()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
