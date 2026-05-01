import { useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import { useRouter } from 'next/router'

export default function Create() {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const router = useRouter()

  async function handle(e) {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post('/api/generate/video', { title, text }, { headers: { Authorization: `Bearer ${token}` } })
      router.push('/dashboard')
    } catch (err) {
      alert(err.response?.data?.error || 'Erro')
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold">Criar vídeo automaticamente</h2>
        <form onSubmit={handle} className="mt-4">
          <input className="w-full p-2 border rounded mb-2" placeholder="Título do projeto" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="w-full p-2 border rounded mb-2 h-40" placeholder="Insira o texto ou roteiro" value={text} onChange={e => setText(e.target.value)} />
          <button className="px-4 py-2 bg-blue-800 text-white rounded">Gerar vídeo</button>
        </form>
      </div>
    </Layout>
  )
}
