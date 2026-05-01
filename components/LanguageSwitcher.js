import { useLanguage } from './LanguageProvider'
import axios from 'axios'

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage()

  async function change(l) {
    setLang(l)
    // persist to server preferences if logged in
    try {
      const token = localStorage.getItem('token')
      if (token) await axios.put('/api/user/preferences', { language: l }, { headers: { Authorization: `Bearer ${token}` } })
    } catch (e) { }
  }

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm text-gray-300 mr-1">{t('language')}: </label>
      <select value={lang} onChange={e=>change(e.target.value)} className="p-1 rounded bg-gray-800 text-white">
        <option value="pt">Português</option>
        <option value="en">English</option>
      </select>
    </div>
  )
}
