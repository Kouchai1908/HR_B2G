import { useState } from 'react'
import { useI18n } from './i18n'
import { Icon } from './icons'
import type { Me } from './me'

type Props = {
  me: Me
  onLogout: () => void
}

export default function AccountMenu({ me, onLogout }: Props) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  const initials = me.full_name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="dropdown">
      <button
        type="button"
        className="dropdown-toggle account-toggle"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="avatar">{initials}</span>
        <span className="account-text">
          <span className="topbar-name">{me.full_name}</span>
          <span className="topbar-role">{t(me.role_label)}</span>
        </span>
        <span className={'dropdown-caret' + (open ? ' open' : '')}>
          <Icon name="chevron" />
        </span>
      </button>

      {open && (
        <>
          <div className="dropdown-backdrop" onClick={() => setOpen(false)} />
          <div className="dropdown-menu">
            <div className="dropdown-header">
              <div className="topbar-name">{me.full_name}</div>
              <div className="topbar-role">{me.employee?.employee_no ?? me.username}</div>
            </div>
            <button type="button" className="dropdown-item danger" onClick={onLogout}>
              <Icon name="logout" />
              <span className="dropdown-item-label">{t('Log out')}</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}