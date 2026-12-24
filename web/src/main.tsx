import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App.tsx'
import { loadMe } from './state/store.ts'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

void loadMe()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
