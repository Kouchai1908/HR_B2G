import type { Lang } from './i18n'
import type { Role } from './me'

// Sementara: prototype (public/prototype.html) diatur lewat penyimpanannya sendiri.
const KEY = 'tt-ess-v4'

const ROLE: Record<Role, string> = {
  employee: 'employee',
  chief_service: 'chief',
  chief_department: 'dept',
  director: 'dir',
  hr_admin: 'hr',
}

type PrototypeWindow = Window & { ESSI?: { set: (lang: string) => void } }

function patch(values: Record<string, unknown>) {
  let saved: Record<string, unknown> = {}
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    // data prototype rusak, mulai dari kosong
  }
  localStorage.setItem(KEY, JSON.stringify({ ...saved, ...values }))
}

export function setPrototypeRole(role: Role) {
  patch({ role: ROLE[role] })
}

// Prototype hanya punya en/pt/tet. Bahasa Indonesia ditampilkan sebagai Inggris.
export function setPrototypeLang(lang: Lang, frame: HTMLIFrameElement | null) {
  const value = lang === 'id' ? 'en' : lang
  patch({ lang: value })
  const win = frame?.contentWindow as PrototypeWindow | null | undefined
  win?.ESSI?.set(value)
}