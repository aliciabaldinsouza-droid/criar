import Link from 'next/link'
import Layout from '../components/Layout'

export default function Home() {
  return (
    <Layout>
      <div className="container mx-auto">
        <div className="bg-gradient-to-b from-white to-gray-100 rounded-lg p-12 shadow">
          <h1 className="text-4xl font-bold text-gray-900">AI Video Studio</h1>
          <p className="mt-4 text-gray-600">Crie vídeos automaticamente com IA — MVP inicial.</p>

          <div className="mt-6">
            <Link href="/auth/register"><a className="px-4 py-2 bg-blue-800 text-white rounded mr-2">Criar conta</a></Link>
            <Link href="/auth/login"><a className="px-4 py-2 border border-gray-300 rounded">Entrar</a></Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}
