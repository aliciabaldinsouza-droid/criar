import { useState } from 'react'
import Layout from '../components/Layout'
import AIControls from '../components/AIControls'
import axios from 'axios'

export default function Images() {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function genImage() {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post('/api/generate/image', { prompt }, { headers: { Authorization: `Bearer ${token}` } })
      setResult(res.data.url)
      alert('Imagem gerada e salva na sua biblioteca')
    } catch (e) {
      alert('Erro ao gerar imagem')
    } finally { setLoading(false) }
  }

  return (
    <Layout>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold">Gerador de Imagens</h2>
        <p className="text-gray-600 mt-2">Use IA para criar imagens a partir de texto.</p>

        <textarea className="w-full p-2 border rounded mb-2 h-40" placeholder="Descreva a imagem" value={prompt} onChange={e => setPrompt(e.target.value)} />
        <AIControls onGenerate={genImage} onEdit={() => alert('Melhorar prompt com IA (placeholder)')} onDo={() => alert('Transformar imagem com IA (placeholder)')} />

        {result && <div className="mt-4">
          <h4 className="font-medium">Resultado</h4>
          <img src={result} alt="generated" className="mt-2 border" />
        </div>}
      </div>
    </Layout>
  )
}
