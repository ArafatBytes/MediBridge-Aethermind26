import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted fonts: Bangla and Latin subsets load only when text needs them.
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/500.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/hind-siliguri/700.css'
import '@fontsource-variable/anek-bangla/index.css'
import '@fontsource/opendyslexic/400.css'

import './styles/index.css'
import './i18n'
import { App } from './App'

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root is missing from index.html')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
