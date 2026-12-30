import { useEffect, useState } from 'react'
import { isLoggedIn, logout } from './auth'
import LoginPage from './LoginPage'
import { loadSettings, type ClientSettings } from './settings'

function App() {
  const [settings, setSettings] = useState<ClientSettings | null>(null)
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())

  useEffect(() => {
    loadSettings()
      .then((s) => {
        document.title = s.org_name
        document.documentElement.style.setProperty('--primary', s.primary_color)
        setSettings(s)
      })
      .catch((err) => console.error(err))
  }, [])

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin === window.location.origin && e.data === 'hr-logout') {
        logout()
        setLoggedIn(false)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  if (!loggedIn) {
    return <LoginPage settings={settings} onLoggedIn={() => setLoggedIn(true)} />
  }

  return (
    <iframe
      src="/prototype.html"
      title="HR prototype"
      style={{ border: 0, width: '100vw', height: '100vh', display: 'block' }}
    />
  )
}

export default App