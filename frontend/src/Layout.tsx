import { useEffect, useRef, useState } from 'react'
import { useI18n } from './i18n'
import { Icon } from './icons'
import AccountMenu from './AccountMenu'
import LangSwitch from './LangSwitch'
import type { Me } from './me'
import { menuFor, pageLabel } from './menu'
import { setPrototypeLang } from './prototype'
import type { ClientSettings } from './settings'


type Props = {
  settings: ClientSettings | null
  me: Me
  onLogout: () => void
}

const HIDE_PROTOTYPE_SHELL = 'aside[data-sidebar], header { display: none !important; }'

export default function Layout({ settings, me, onLogout }: Props) {
  const { lang, t } = useI18n()
  const sections = menuFor(me.role, settings?.features ?? {})
  const [page, setPage] = useState('dash')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin === window.location.origin && e.data?.type === 'hr-page') {
        setPage(e.data.page)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Isi halaman (prototype) ikut berganti bahasa.
  useEffect(() => {
    setPrototypeLang(lang, frameRef.current)
  }, [lang])

  function hidePrototypeShell() {
    const doc = frameRef.current?.contentDocument
    if (!doc) return
    const style = doc.createElement('style')
    style.textContent = HIDE_PROTOTYPE_SHELL
    doc.head.appendChild(style)
  }

  function go(target: string) {
    frameRef.current?.contentWindow?.postMessage({ type: 'hr-go', page: target }, window.location.origin)
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">
            {settings?.logo ? <img src={settings.logo} alt="" /> : settings?.short_name ?? 'HR'}
          </span>
          <div>
            <div className="sidebar-org">{settings?.org_name ?? 'HR System'}</div>
            <div className="sidebar-sub">{t(me.role_label)}</div>
          </div>
        </div>

        <nav>
          {sections.map((s) => (
            <div key={s.title} className="sidebar-section">
              <div className="sidebar-title">{t(s.title)}</div>
              {s.groups.map((g) => {
                const target = g.page
                if (target) {
                  return (
                    <button
                      key={g.id}
                      className={'sidebar-item' + (page === target ? ' active' : '')}
                      onClick={() => go(target)}
                    >
                      <span className="sidebar-label">
                        <Icon name={g.icon} />
                        {t(g.label)}
                      </span>
                    </button>
                  )
                }
                const isOpen = !!open[g.id] || !!g.children?.some((c) => c.page === page)
                return (
                  <div key={g.id}>
                    <button
                      className="sidebar-item"
                      aria-expanded={isOpen}
                      onClick={() => setOpen((o) => ({ ...o, [g.id]: !isOpen }))}
                    >
                      <span className="sidebar-label">
                        <Icon name={g.icon} />
                        {t(g.label)}
                      </span>
                      <span className="sidebar-caret">{isOpen ? '▾' : '▸'}</span>
                    </button>
                    {isOpen &&
                      g.children?.map((c) => (
                        <button
                          key={c.page}
                          className={'sidebar-sub-item' + (page === c.page ? ' active' : '')}
                          onClick={() => go(c.page)}
                        >
                          {t(c.label)}
                        </button>
                      ))}
                  </div>
                )
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-title">{t(pageLabel(sections, page))}</div>
          <div className="topbar-user">
            <LangSwitch />
            <AccountMenu me={me} onLogout={onLogout} />
          </div>
        </header>
        <iframe
          ref={frameRef}
          className="content-frame"
          src="/prototype.html"
          title="Content"
          onLoad={hidePrototypeShell}
        />
      </div>
    </div>
  )
}