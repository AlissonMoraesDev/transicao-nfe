import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import Landing from './Landing'
import '../fonts.css'
import '../index.css'
import './landing.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <Landing />
    </MotionConfig>
  </React.StrictMode>,
)
