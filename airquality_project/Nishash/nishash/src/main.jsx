import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

// Get the root DOM element
const rootElement = document.getElementById('root')

// Create React root and render the app
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)