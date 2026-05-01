import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Link from 'next/link'

export default function Dashboard() {
  const [projects, setProjects] = useState([])

  useEffect(() => {
    async function load() {
      const token = localStorage.getItem('token')
      if (!token) return
      const res = await axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } })
      setProjects(res.data.projects)
    }
    load()
  }, [])

  return (
    <Layout>
      <div className="container">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Meus Projetos</h2>
          <Link href="/create"><a className="px-4 py-2 bg-gold text-white rounded" style={{ background: '#bfa46f' }}>Criar vídeo automaticamente</a></Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6">
          {projects.map(p => (
            <div key={p._id} className="border p-4 rounded">
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-sm text-gray-600">Criado em {new Date(p.createdAt).toLocaleString()}</p>
              {p.videoPath ? <a className="text-blue-700 mt-2 block" href={p.videoPath} download>Baixar vídeo</a> : <span className="text-gray-500">Sem vídeo ainda</span>}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
