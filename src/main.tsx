import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'

// Static metadata is for link previews. Helmet takes over on client navigation.
document.head.querySelectorAll([
  'title', 'link[rel="canonical"]', 'meta[name="title"]', 'meta[name="description"]',
  'meta[name="keywords"]', 'meta[name="robots"]', 'meta[name^="twitter:"]', 'meta[property^="twitter:"]',
  ...['type', 'url', 'title', 'description', 'image', 'locale'].map(key => 'meta[property="og:' + key + '"]'),
].join(',')).forEach(tag => tag.remove())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
