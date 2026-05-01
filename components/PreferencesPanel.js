import { useEffect, useState } from 'react'
import axios from 'axios'

export default function PreferencesPanel({ onApply }) {
  const [prefs, setPrefs] = useState({ style: 'cinematic', colorPalette: '#0f172a', narrator: 'voz_masculina_1', presets: [] })
  const [voices, setVoices] = useState([])
  const [presetName, setPresetName] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const token = localStorage.getItem('token')
        if (!token) return
        const res = await axios.get('/api/user/preferences', { headers: { Authorization: `Bearer ${token}` } })
        setPrefs(p => ({ ...p, ...(res.data.preferences || {}) }))
        // load voices
        try {
          const v = await axios.get('/api/tts/voices')
          setVoices(v.data.voices || [])
        } catch (e) {
          // ignore
        }
      } catch (e) {
        console.warn('Preferences load failed')
      }
    }
    load()
  }, [])

  async function save() {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.put('/api/user/preferences', prefs, { headers: { Authorization: `Bearer ${token}` } })
      setPrefs(res.data.preferences)
      alert('Preferências salvas')
    } catch (e) {
      alert('Erro ao salvar preferências')
    }
  }

  function addPreset() {
    if (!presetName) return alert('Nome do preset')
    const newPresets = [...(prefs.presets || []), { name: presetName, style: prefs.style, colorPalette: prefs.colorPalette, narrator: prefs.narrator }]
    setPrefs(p => ({ ...p, presets: newPresets }))
    setPresetName('')
  }

  function applyPreset(p) {
    setPrefs(prev => ({ ...prev, style: p.style, colorPalette: p.colorPalette, narrator: p.narrator }))
    onApply && onApply({ style: p.style, colorPalette: p.colorPalette, narrator: p.narrator })
  }

  return (
    <div className="border rounded p-3 bg-white">
      <h4 className="font-semibold">Preferências / Estilos</h4>
      <div className="mt-2">
        <label className="block text-sm font-medium">Estilo</label>
        <select className="w-full p-2 border rounded" value={prefs.style} onChange={e=>setPrefs(p=>({...p, style:e.target.value}))}>
          <option value="cinematic">Cinemático</option>
          <option value="dramatic">Dramático</option>
          <option value="minimal">Minimalista</option>
          <option value="cartoon">Desenho / Cartoon</option>
          <option value="documentary">Documentário</option>
        </select>

        <label className="block text-sm font-medium mt-2">Paleta / Cor principal</label>
        <input className="w-full p-2 border rounded" value={prefs.colorPalette} onChange={e=>setPrefs(p=>({...p, colorPalette:e.target.value}))} />

        <label className="block text-sm font-medium mt-2">Narrador padrão</label>
        <select className="w-full p-2 border rounded" value={prefs.narrator} onChange={e=>setPrefs(p=>({...p, narrator:e.target.value}))}>
          {voices.length > 0 ? voices.map(v => (
            <option key={v.id || v.voice_id} value={v.id || v.voice_id}>{v.name || v.voice || `${v.id}`}</option>
          )) : (
            <>
              <option value="voz_masculina_1">Masculino 1</option>
              <option value="voz_feminina_1">Feminino 1</option>
              <option value="voz_infantil_1">Infantil</option>
            </>
          )}
        </select>

        <label className="block text-sm font-medium mt-2">Idioma preferido</label>
        <select className="w-full p-2 border rounded" value={prefs.language || 'pt'} onChange={e=>setPrefs(p=>({...p, language:e.target.value}))}>
          <option value="pt">Português</option>
          <option value="en">English</option>
        </select>

        <div className="mt-3 flex gap-2">
          <input placeholder="Nome do preset" value={presetName} onChange={e=>setPresetName(e.target.value)} className="flex-1 p-2 border rounded" />
          <button onClick={addPreset} className="px-3 py-2 bg-gray-800 text-white rounded">Salvar preset</button>
        </div>

        <div className="mt-3">
          <button onClick={()=>{ onApply && onApply({ style:prefs.style, colorPalette:prefs.colorPalette, narrator:prefs.narrator }); alert('Aplicado ao editor') }} className="px-3 py-2 bg-blue-800 text-white rounded mr-2">Aplicar</button>
          <button onClick={save} className="px-3 py-2 bg-green-700 text-white rounded">Salvar preferências</button>
        </div>

        {prefs.presets?.length > 0 && <div className="mt-3">
          <h5 className="font-medium">Presets</h5>
          <ul className="mt-2">
            {prefs.presets.map((p,i)=>(
              <li key={i} className="flex items-center justify-between border p-2 rounded mb-2">
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-500">{p.style} • {p.colorPalette}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=>applyPreset(p)} className="px-2 py-1 bg-blue-600 text-white rounded">Aplicar</button>
                </div>
              </li>
            ))}
          </ul>
        </div>}
      </div>
    </div>
  )
}
