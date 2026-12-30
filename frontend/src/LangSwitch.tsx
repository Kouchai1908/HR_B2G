import { useState } from 'react'
import Flag from './Flag'
import { LANG_NAMES, useI18n } from './i18n'
import { Icon } from './icons'

export default function LangSwitch() {
  const { lang, languages, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  if (languages.length < 2) return null

  return (
    <div className="dropdown">
      <button
        type="button"
        className="dropdown-toggle"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t('Language')}
        onClick={() => setOpen((o) => !o)}
      >
        <Flag lang={lang} />
        <span>{LANG_NAMES[lang]}</span>
        <span className={'dropdown-caret' + (open ? ' open' : '')}>
          <Icon name="chevron" />
        </span>
      </button>

      {open && (
        <>
          <div className="dropdown-backdrop" onClick={() => setOpen(false)} />
          <div className="dropdown-menu" role="group" aria-label={t('Language')}>
            {languages.map((l) => (
              <button
                key={l}
                type="button"
                className={'dropdown-item' + (l === lang ? ' active' : '')}
                aria-pressed={l === lang}
                onClick={() => {
                  setLang(l)
                  setOpen(false)
                }}
              >
                <Flag lang={l} />
                <span className="dropdown-item-label">{LANG_NAMES[l]}</span>
                {l === lang && <span className="dropdown-check">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}