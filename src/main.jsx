import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './cinematic.css'
import './editorial.css'
import App from './App.jsx'
import { applyPalette, readPreference, resolvePalette } from './lib/palettes'

applyPalette(resolvePalette(readPreference()))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
