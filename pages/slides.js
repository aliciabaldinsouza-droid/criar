import { useState } from 'react'
import Layout from '../components/Layout'
import AIControls from '../components/AIControls'
import axios from 'axios'

export default function Slides() {
  const [title, setTitle] = useState('')
  const [outline, setOutline] = useState('')
  const [generating, setGenerating] = useState(false)

  async function genSlides() {
    setGenerating(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post('/api/generate/slides', { title, outline }, { headers: { Authorization: `Bearer ${token}` } })
      alert('Slides gerados e salvos na sua biblioteca!')
    } catch (e) {
      alert('Erro ao gerar slides')
    } finally { setGenerating(false) }
  }

  return (
    <Layout>
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Gerador de Apresentações</h2>
        <p className="text-gray-600 mt-2">Insira um roteiro ou tópicos para gerar slides automaticamente.</p>

        <div className="mt-4">
          <input className="w-full p-2 border rounded mb-2" placeholder="Título da apresentação" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="w-full p-2 border rounded mb-2 h-48" placeholder="Insira tópicos ou roteiro" value={outline} onChange={e => setOutline(e.target.value)} />

          <AIControls onGenerate={genSlides} onEdit={() => alert('Editar com IA (placeholder)')} onDo={() => alert('Fazer com IA (placeholder)')} />
        </div>
      </div>
    </Layout>
  )
}
