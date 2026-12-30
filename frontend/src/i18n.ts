import { createContext, useContext } from 'react'
import { ID, PT, TET, type Dict } from './translations'

export type Lang = 'tet' | 'pt' | 'en' | 'id'

export const LANG_SHORT: Record<Lang, string> = { tet: 'TET', pt: 'PT', en: 'EN', id: 'ID' }
export const LANG_NAMES: Record<Lang, string> = {
  tet: 'Tetun',
  pt: 'Português',
  en: 'English',
  id: 'Bahasa Indonesia',
}

// Bahasa Inggris tidak perlu kamus: teks aslinya sudah bahasa Inggris.
const DICTS: Record<Lang, Dict> = { tet: TET, pt: PT, en: {}, id: ID }

export type I18n = {
  lang: Lang
  languages: Lang[]
  setLang: (lang: Lang) => void
  t: (text: string) => string
}

export function makeI18n(lang: Lang, languages: Lang[], setLang: (lang: Lang) => void): I18n {
  return { lang, languages, setLang, t: (text) => DICTS[lang][text] ?? text }
}

export const I18nContext = createContext<I18n>(makeI18n('en', ['en'], () => {}))

export function useI18n(): I18n {
  return useContext(I18nContext)
}