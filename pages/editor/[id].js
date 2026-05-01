import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../../components/Layout'
import ChatAssistant from '../../components/ChatAssistant'
import FileUploader from '../../components/FileUploader'
import Timeline from '../../components/Timeline'
import PreferencesPanel from '../../components/PreferencesPanel'
import NarrationPanel from '../../components/NarrationPanel'
import Card from '../../components/ui/Card'

export default function EditorPage({}) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [narrator, setNarrator] = useState('voz_masculina_1')
  const [color, setColor] = useState('#0f172a')

  useEffect(() => {
    const id = window.location.pathname.split('/').pop()
    async function load() {
      const token = localStorage.getItem('token')
      if (!token) return
      try {
        const res = await axios.get(`/api/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        setProject(res.data.project)
        setTitle(res.data.project.title)
        setText(res.data.project.data?.text || '')
        setColor(res.data.project.data?.color || '#0f172a')
        setNarrator(res.data.project.data?.narrator || 'voz_masculina_1')
      } catch (e) {
        alert('Erro ao carregar projeto')
      } finally { setLoading(false) }
    }
    load()
  }, [])

  async function save() {
    if (!project) return
    const token = localStorage.getItem('token')
    const payload = { title, data: { ...project.data, text, color, narrator }, media: project.media, type: project.type }
    try {
      const res = await axios.put(`/api/projects/${project._id}`, payload, { headers: { Authorization: `Bearer ${token}` } })
      setProject(res.data.project)
      alert('Salvo')
    } catch (e) {
      alert('Erro ao salvar')
    }
  }

  async function editWithAI() {
    const token = localStorage.getItem('token')
    if (!project) return
    try {
      const res = await axios.post('/api/ai/edit', { project }, { headers: { Authorization: `Bearer ${token}` } })
      const edited = res.data.edited
      setText(edited.data.text)
      setColor(res.data.suggestions?.color || color)
      setNarrator(res.data.suggestions?.narrator || narrator)
      // optionally save automatically
      await axios.put(`/api/projects/${project._id}`, { title: edited.title || title, data: edited.data }, { headers: { Authorization: `Bearer ${token}` } })
      alert('Editado com IA e salvo')
    } catch (e) {
      alert('Erro ao editar com IA')
    }
  }

  async function onUploaded(res) {
    // refresh project media list
    const token = localStorage.getItem('token')
    const r = await axios.get(`/api/projects/${project._id}`, { headers: { Authorization: `Bearer ${token}` } })
    setProject(r.data.project)
  }

  async function handleNarrationApplied({ audioUrl }) {
    // Attach audio to project and optionally create avatar sync if image available
    const token = localStorage.getItem('token')
    try {
      // refresh project
      const r = await axios.get(`/api/projects/${project._id}`, { headers: { Authorization: `Bearer ${token}` } })
      setProject(r.data.project)
      // If project has an image (jpg/png) use it to create avatar
      const image = r.data.project.media?.find(m => m.endsWith('.png') || m.endsWith('.jpg') || m.endsWith('.jpeg'))
      if (image) {
        await axios.post('/api/avatar/sync', { imageUrl: image, audioUrl, projectId: project._id }, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } })
        const rr = await axios.get(`/api/projects/${project._id}`, { headers: { Authorization: `Bearer ${token}` } })
        setProject(rr.data.project)
        alert('Narração aplicada e avatar sincronizado')
      } else {
        alert('Áudio anexado ao projeto. Faça upload de uma imagem para criar o avatar.')
      }
    } catch (e) {
      console.error(e)
      alert('Erro ao aplicar narração')
    }
  }

  async function renderWithAvatar() {
    if (!project) return
    const token = localStorage.getItem('token')
    const avatar = project.media?.find(m => m.endsWith('.mp4')) || project.media?.[0]
    const audio = project.media?.find(m => m.endsWith('.mp3'))
    if (!avatar || !audio) return alert('É necessário um avatar (vídeo) e um áudio (TTS) na biblioteca')
    try {
      const res = await axios.post('/api/render/render', { projectId: project._id, avatarUrl: avatar, audioUrl: audio }, { headers: { Authorization: `Bearer ${token}` } })
      // refresh project
      const r = await axios.get(`/api/projects/${project._id}`, { headers: { Authorization: `Bearer ${token}` } })
      setProject(r.data.project)
      alert('Render concluído!')
    } catch (e) {
      alert('Erro ao renderizar')
    }
  }

  if (loading) return <Layout><div>Carregando...</div></Layout>
  if (!project) return <Layout><div>Projeto não encontrado</div></Layout>

  return (
    <Layout right={(
      <div className="space-y-4">
        <PreferencesPanel onApply={({ colorPalette, narrator }) => { setColor(colorPalette); setNarrator(narrator) }} />
        <NarrationPanel projectId={project._id} onApplied={handleNarrationApplied} />
        <Card>
          <h4 className="font-semibold">Assistente</h4>
          <ChatAssistant />
        </Card>
      </div>
    )}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Editor: {project.title}</h2>
          <div className="flex items-center gap-2">
            <button className="btn-ghost" onClick={save}>Salvar</button>
            <button className="btn-primary" onClick={editWithAI}>Editar com IA</button>
          </div>
        </div>

        <div className="soft-card p-4">
          <label className="block font-medium">Título</label>
          <input className="w-full soft-input mb-3" value={title} onChange={e => setTitle(e.target.value)} />

          <label className="block font-medium">Texto / Roteiro</label>
          <textarea className="w-full soft-input h-48 mb-3" value={text} onChange={e => setText(e.target.value)} />

          <div className="flex gap-4 items-center mb-3">
            <div>
              <label className="block font-medium">Narrador</label>
              <select value={narrator} onChange={e => setNarrator(e.target.value)} className="soft-input p-2">
                <option value="voz_masculina_1">Masculino 1</option>
                <option value="voz_feminina_1">Feminino 1</option>
                <option value="voz_infantil_1">Infantil</option>
              </select>
            </div>

            <div>
              <label className="block font-medium">Cor</label>
              <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 p-0 border rounded" />
            </div>
          </div>

          <div className="mt-4">
            <h4 className="font-medium">Mídia</h4>
            <ul>
              {project.media?.map((m,i) => <li key={i}><a className="text-blue-700" href={m} target="_blank" rel="noreferrer">{m}</a></li>)}
            </ul>
            <div className="mt-4">
              <FileUploader onUploaded={onUploaded} projectId={project._id} />
            </div>
            <div className="mt-4">
              <Timeline clips={(project.media||[]).map(m=>({title:m,type:m.split('.').pop()}))} onChange={(c)=>console.log('timeline',c)} />
            </div>
            <div className="mt-3">
              <button onClick={renderWithAvatar} className="px-4 py-2 bg-indigo-700 text-white rounded">Renderizar com Avatar</button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
