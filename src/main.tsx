import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import App from './App'
import './fonts.css'
import './index.css'
import { getHostDownloads } from './lib/hostDownloads'

getHostDownloads() // pré-carrega o canal de downloads quando hospedado como artifact

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>,
)
