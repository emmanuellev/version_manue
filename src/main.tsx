import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './install'
import { registerSW } from 'virtual:pwa-register'

// Vérifie les mises à jour au démarrage puis toutes les heures, et recharge l'app quand une nouvelle version est prête.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (reg) setInterval(() => reg.update(), 60 * 60 * 1000)
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
