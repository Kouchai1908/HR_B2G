import { useEffect, useState, type ReactNode } from 'react'
import { isLoggedIn, logout } from './auth'
import { I18nContext, makeI18n, type Lang } from './i18n'
import Layout from './Layout'
import LoginPage from './LoginPage'
import { loadMe, type Me } from './me'
import { setPrototypeRole } from './prototype'
import { loadSettings, type ClientSettings } from './settings'

const LANG_KEY = 'lang'

function App() {
  const [settings, setSettings] = useState<ClientSettings | null>(null)
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())
  const [me, setMe] = useState<Me | null>(null)
  const [chosenLang, setChosenLang] = useState(localStorage.getItem(LANG_KEY))

  // Bahasa: pilihan user (kalau masih aktif di Client settings), kalau tidak → bahasa default instansi.
  const languages = (settings?.languages ?? ['en']) as Lang[]
  const lang = (
    chosenLang && languages.includes(chosenLang as Lang) ? chosenLang : (settings?.default_language ?? 'en')
  ) as Lang
  const i18n = makeI18n(lang, languages, (l) => {
    localStorage.setItem(LANG_KEY, l)
    setChosenLang(l)
  })

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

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

  let content: ReactNode
  if (!loggedIn) {
    content = <LoginPage settings={settings} onLoggedIn={() => setLoggedIn(true)} />
  } else if (!me) {
    content = <div className="loading">{i18n.t('Loading...')}</div>
  } else {
    content = (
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

  return <I18nContext.Provider value={i18n}>{content}</I18nContext.Provider>
}

export default App