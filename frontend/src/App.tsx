import { useEffect, useState } from 'react'
import { isLoggedIn, logout } from './auth'
import LoginPage from './LoginPage'
import { loadMe, type Me, type Role } from './me'
import { loadSettings, type ClientSettings } from './settings'
import Layout from './Layout'

// Sementara: prototype dibuka sesuai role user yang login.
const PROTOTYPE_ROLE: Record<Role, string> = {
  employee: 'employee',
  chief_service: 'chief',
  chief_department: 'dept',
  director: 'dir',
  hr_admin: 'hr',
}

function setPrototypeRole(role: Role) {
  const KEY = 'tt-ess-v4'
  let saved: Record<string, unknown> = {}
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    // data prototype rusak, mulai dari kosong
  }
  localStorage.setItem(KEY, JSON.stringify({ ...saved, role: PROTOTYPE_ROLE[role] }))
}

function App() {
  const [settings, setSettings] = useState<ClientSettings | null>(null)
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())
  const [me, setMe] = useState<Me | null>(null)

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
    if (!loggedIn) return
    loadMe()
      .then((m) => {
        setPrototypeRole(m.role)
        setMe(m)
      })
      .catch((err) => {
        console.error(err)
        logout()
        setMe(null)
        setLoggedIn(false)
      })
  }, [loggedIn])

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin === window.location.origin && e.data === 'hr-logout') {
        logout()
        setMe(null)
        setLoggedIn(false)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  if (!loggedIn) {
    return <LoginPage settings={settings} onLoggedIn={() => setLoggedIn(true)} />
  }

  if (!me) {
    return <div className="loading">Loading...</div>
  }

   return (
    <Layout
      settings={settings}
      me={me}
      onLogout={() => {
        logout()
        setMe(null)
        setLoggedIn(false)
      }}
    />
  )
}

export default App