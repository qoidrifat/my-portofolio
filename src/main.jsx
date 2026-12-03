import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Synchronously hydrate persisted theme & surface material before first React paint
// (lives inside the bundled self-origin ES module to stay 100% CSP script-src 'self' compliant).
try {
  const savedAccent = localStorage.getItem('portfolio-accent-theme') || 'blue'
  const savedMaterial = localStorage.getItem('portfolio-surface-material') || 'standard'
  document.documentElement.setAttribute('data-accent', savedAccent)
  document.documentElement.setAttribute('data-material', savedMaterial)
} catch {
  /* private browsing / SSR */
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
