import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { HmiProvider } from './context/HmiContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HmiProvider>
      <App />
    </HmiProvider>
  </StrictMode>,
)
