import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App.tsx'
import { start } from './state/store.ts'
import { fitKeyboard } from './ui/fitKeyboard.ts'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

void start()
fitKeyboard()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
