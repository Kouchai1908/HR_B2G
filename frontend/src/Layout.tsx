import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'
import type { Me } from './me'
import { menuFor, pageLabel } from './menu'
import type { ClientSettings } from './settings'

type Props = {
  settings: ClientSettings | null
  me: Me
  onLogout: () => void
}

const HIDE_PROTOTYPE_SHELL = 'aside[data-sidebar], header { display: none !important; }'

export default function Layout({ settings, me, onLogout }: Props) {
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

  const initials = me.full_name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">
            {settings?.logo ? <img src={settings.logo} alt="" /> : settings?.short_name ?? 'HR'}
          </span>
          <div>
            <div className="sidebar-org">{settings?.org_name ?? 'HR System'}</div>
            <div className="sidebar-sub">{me.role_label}</div>
          </div>
        </div>

        <nav>
          {sections.map((s) => (
            <div key={s.title} className="sidebar-section">
              <div className="sidebar-title">{s.title}</div>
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
                        {g.label}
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
                        {g.label}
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
                          {c.label}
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
          <div className="topbar-title">{pageLabel(sections, page)}</div>
          <div className="topbar-user">
            <span className="avatar">{initials}</span>
            <div>
              <div className="topbar-name">{me.full_name}</div>
              <div className="topbar-role">{me.role_label}</div>
            </div>
            <button className="topbar-logout" onClick={onLogout}>
              Log out
            </button>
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