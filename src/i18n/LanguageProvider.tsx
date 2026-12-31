import { useState, useEffect, type ReactNode } from 'react'
import { LanguageContext, type Language } from './LanguageContext'
import { translations } from './translations'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    const requested = new URLSearchParams(window.location.search).get('lang')
    if (requested === 'en' || requested === 'ko') return requested
    try {
      return localStorage.getItem('lang') === 'en' ? 'en' : 'ko'
    } catch {
      return 'ko'
    }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('lang', lang)
    } catch {
      // Downloads also work with browser storage disabled.
    }
  }, [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}
