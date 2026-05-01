import { useState } from 'react'
import axios from 'axios'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const router = useRouter()

  async function handle(e) {
    e.preventDefault()
    try {
      await axios.post('/api/auth/register', { name, email, password })
      router.push('/auth/login')
    } catch (err) {
      alert(err.response?.data?.error || 'Erro')
    }
  }

  return (
    <Layout>
      <div className="max-w-md">
        <h2 className="text-2xl font-semibold">Criar conta</h2>
        <form onSubmit={handle} className="mt-4">
          <input className="w-full p-2 border rounded mb-2" placeholder="Nome" value={name} onChange={e => setName(e.target.value)} />
          <input className="w-full p-2 border rounded mb-2" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" className="w-full p-2 border rounded mb-2" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)} />
          <button className="px-4 py-2 bg-blue-800 text-white rounded">Criar</button>
        </form>
      </div>
    </Layout>
  )
}
