import { useState } from 'react'
import axios from 'axios'

export default function ChatAssistant() {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('chat') // 'chat' or 'command'
  const quickButtons = [
    'melhore esse vídeo',
    'troque a imagem por algo mais moderno',
    'deixe o vídeo mais dinâmico',
    'mude só o título',
    'faça um estilo minimalista'
  ]

  async function send() {
    if (!text) return
    const token = localStorage.getItem('token')
    const userMsg = { from: 'user', text }
    setMessages(m => [...m, userMsg])
    setText('')
    setLoading(true)
    try {
      if (mode === 'chat') {
        const res = await axios.post('/api/ai/chat', { message: text }, { headers: { Authorization: `Bearer ${token}` } })
        const reply = res.data.reply
        setMessages(m => [...m, { from: 'assistant', text: reply }])
      } else {
        // command mode: need project context
        const projectId = window.location.pathname.split('/').pop()
        const res = await axios.post('/api/ai/command', { command: text, projectId }, { headers: { Authorization: `Bearer ${token}` } })
        const replyLines = []
        if (res.data.actions) replyLines.push('Ações previstas: ' + JSON.stringify(res.data.actions))
        if (res.data.result?.results) replyLines.push('Resultados: ' + res.data.result.results.map(r=>`${r.action}: ${r.info}`).join(' | '))
        const reply = replyLines.join('\n') || 'Comando executado'
        setMessages(m => [...m, { from: 'assistant', text: reply }])
      }
    } catch (e) {
      setMessages(m => [...m, { from: 'assistant', text: 'Erro ao contatar IA' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="border rounded p-3 bg-white">
      <h4 className="font-semibold">Assistente IA</h4>
      <div className="flex items-center gap-3 mb-2">
        <label className="text-sm">Modo:</label>
        <select value={mode} onChange={e=>setMode(e.target.value)} className="p-1 border rounded">
          <option value="chat">Chat</option>
          <option value="command">Comando (executa alterações)</option>
        </select>
      </div>
      <div className="flex gap-2 mb-2">
        {quickButtons.map((b,i)=> (
          <button key={i} onClick={()=>{ setText(b); if (mode==='command') send(); }} className="px-2 py-1 bg-gray-200 rounded text-sm">{b}</button>
        ))}
      </div>
      <div className="h-48 overflow-auto mt-2 p-2 bg-gray-50">
        {messages.map((m, i) => (
          <div key={i} className={`mb-2 ${m.from==='user' ? 'text-right' : ''}`}>
            <div className={m.from==='user' ? 'inline-block bg-blue-100 px-3 py-1 rounded' : 'inline-block bg-gray-100 px-3 py-1 rounded'}>{m.text}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input value={text} onChange={e => setText(e.target.value)} className="flex-1 p-2 border rounded" placeholder="Pergunte à IA sobre edição..." />
        <button onClick={send} className="px-3 py-2 bg-blue-800 text-white rounded" disabled={loading}>{loading ? 'Enviando...' : 'Enviar'}</button>
      </div>
    </div>
  )
}
