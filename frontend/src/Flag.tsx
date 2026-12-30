import type { ReactElement } from 'react'
import type { Lang } from './i18n'

// Bendera adalah gambar (seperti logo), jadi warnanya tetap — bukan warna tema.
const FLAGS: Record<Lang, ReactElement> = {
  en: (
    <svg viewBox="7.5 0 45 30">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" fill="none" stroke="#FFFFFF" strokeWidth="6" />
      <path
        d="M0,0 L30,15 L25.53,15 L0,2.24 Z M60,30 L30,15 L34.47,15 L60,27.76 Z M60,0 L30,15 L30,12.76 L55.53,0 Z M0,30 L30,15 L30,17.24 L4.47,30 Z"
        fill="#C8102E"
      />
      <path d="M30,0 V30 M0,15 H60" fill="none" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 V30 M0,15 H60" fill="none" stroke="#C8102E" strokeWidth="6" />
    </svg>
  ),
  pt: (
    <svg viewBox="0 0 600 400">
      <rect width="240" height="400" fill="#046A38" />
      <rect x="240" width="360" height="400" fill="#DA291C" />
      <circle cx="240" cy="200" r="78" fill="none" stroke="#FFE100" strokeWidth="20" />
      <path d="M168,200 H312 M240,128 V272" fill="none" stroke="#FFE100" strokeWidth="10" />
      <path d="M196,146 H284 V214 Q284,262 240,268 Q196,262 196,214 Z" fill="#DA291C" />
      <path d="M210,160 H270 V212 Q270,246 240,251 Q210,246 210,212 Z" fill="#FFFFFF" />
      <path
        d="M234,170 h12 v14 h-12 Z M234,198 h12 v14 h-12 Z M234,226 h12 v14 h-12 Z M218,198 h12 v14 h-12 Z M250,198 h12 v14 h-12 Z"
        fill="#002D72"
      />
    </svg>
  ),
  tet: (
    <svg viewBox="0 0 675 450">
      <rect width="900" height="450" fill="#DC241F" />
      <polygon points="0,0 450,225 0,450" fill="#FFC726" />
      <polygon points="0,0 300,225 0,450" fill="#000000" />
      <polygon
        points="42.5,186.0 97.9,197.8 126.2,148.7 132.1,205.1 187.6,216.8 135.8,239.9 141.7,296.3 103.8,254.1 52.0,277.2 80.4,228.1"
        fill="#FFFFFF"
      />
    </svg>
  ),
  id: (
    <svg viewBox="0 0 3 2">
      <rect width="3" height="1" fill="#CE1126" />
      <rect y="1" width="3" height="1" fill="#FFFFFF" />
    </svg>
  ),
}

export default function Flag({ lang }: { lang: Lang }) {
  return (
    <span className="flag" aria-hidden="true">
      {FLAGS[lang]}
    </span>
  )
}