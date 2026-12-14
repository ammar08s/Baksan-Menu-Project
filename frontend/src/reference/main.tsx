import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import MenuReferencePage from './MenuReferencePage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MenuReferencePage />
  </StrictMode>,
)
