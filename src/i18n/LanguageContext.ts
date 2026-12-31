import { createContext, useContext } from 'react'
import type { translations } from './translations'

export type Language = 'ko' | 'en'
type TranslationKeys = (typeof translations)['ko']

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: TranslationKeys
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
