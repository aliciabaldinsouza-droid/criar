import { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import en from '../locales/en.json'
import pt from '../locales/pt.json'

const translations = { en, pt }
const LanguageContext = createContext()

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('pt')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    // Try load from localStorage
    const l = localStorage.getItem('lang')
    if (l) setLang(l)
    // If user logged in, try to fetch saved preference
    async function loadFromServer() {
      try {
        const token = localStorage.getItem('token')
        if (!token) return setLoaded(true)
        const res = await axios.get('/api/user/preferences', { headers: { Authorization: `Bearer ${token}` } })
        if (res.data.preferences?.language) {
          setLang(res.data.preferences.language)
          localStorage.setItem('lang', res.data.preferences.language)
        }
      } catch (e) {
        // ignore
      } finally {
        setLoaded(true)
      }
    }
    loadFromServer()
  }, [])

  useEffect(() => {
    localStorage.setItem('lang', lang)
  }, [lang])

  function t(key) {
    return translations[lang]?.[key] || key
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, loaded }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
