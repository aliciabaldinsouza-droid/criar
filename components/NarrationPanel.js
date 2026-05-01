import React, { useEffect, useState } from 'react'
import VoiceRecorder from './VoiceRecorder'

export default function NarrationPanel({ projectId, onApplied }) {
  const [voices, setVoices] = useState([])
  const [voice, setVoice] = useState('')
  const [text, setText] = useState('')
  const [rate, setRate] = useState(1)
  const [volume, setVolume] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [emotion, setEmotion] = useState('neutral')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(()=>{
    fetch('/api/tts/voices').then(r=>r.json()).then(d=>{
      setVoices(d.voices || [])
      if (d.voices && d.voices[0]) setVoice(d.voices[0].id || d.voices[0].name)
    }).catch(()=>{})
  },[])

  async function handlePreview() {
    const res = await fetch('/api/tts/generate', {
      method: 'POST', headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ text, voice, rate, volume, pitch, preview: true })
    })
    const data = await res.json()
    setPreviewUrl(data.url)
  }

  async function handleGenerate() {
    setUploading(true)
    const res = await fetch('/api/tts/generate', {
      method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization': '' },
      body: JSON.stringify({ text, voice, rate, volume, pitch, projectId })
    })
    const data = await res.json()
    setUploading(false)
    if (data.url) {
      // create avatar sync if project has avatar image or ask user
      if (onApplied) onApplied({ audioUrl: data.url })
    }
  }

  async function handleUpload({ dataUrl, blob, url }) {
    setUploading(true)
    const resp = await fetch('/api/tts/upload', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ dataUrl, filename: `user-${Date.now()}.webm`, projectId }) })
    const d = await resp.json()
    setUploading(false)
    if (d.url && onApplied) onApplied({ audioUrl: d.url })
  }

  return (
    <div className="p-4 border rounded space-y-3">
      <h3 className="text-lg font-semibold">Narração</h3>
      <textarea className="w-full p-2 border rounded" rows={4} value={text} onChange={e=>setText(e.target.value)} placeholder="Texto da narração" />
      <div className="flex gap-2">
        <select value={voice} onChange={e=>setVoice(e.target.value)} className="flex-1 p-2 border rounded">
          {voices.map(v=> <option key={v.id||v.name} value={v.id||v.name}>{v.name || v.id}</option>)}
        </select>
        <select value={emotion} onChange={e=>setEmotion(e.target.value)} className="p-2 border rounded">
          <option value="neutral">Neutro</option>
          <option value="happy">Feliz</option>
          <option value="sad">Triste</option>
          <option value="angry">Sério</option>
          <option value="excited">Animado</option>
        </select>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <label className="flex flex-col"><span>Velocidade</span><input type="range" min="0.5" max="2" step="0.05" value={rate} onChange={e=>setRate(Number(e.target.value))} /></label>
        <label className="flex flex-col"><span>Volume</span><input type="range" min="0.2" max="2" step="0.05" value={volume} onChange={e=>setVolume(Number(e.target.value))} /></label>
        <label className="flex flex-col"><span>Intensidade (pitch)</span><input type="range" min="0.5" max="2" step="0.05" value={pitch} onChange={e=>setPitch(Number(e.target.value))} /></label>
      </div>

      <div className="flex gap-2">
        <button className="btn" onClick={handlePreview}>Ouvir Prévia</button>
        <button className="btn btn-primary" onClick={handleGenerate} disabled={uploading}>Gerar narração IA</button>
      </div>

      {previewUrl && <audio src={previewUrl} controls className="w-full" />}

      <div>
        <h4 className="font-medium">Usar minha voz</h4>
        <VoiceRecorder onUpload={handleUpload} />
      </div>
    </div>
  )
}
