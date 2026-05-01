import Layout from '../components/Layout'
import Link from 'next/link'

export default function Videos() {
  return (
    <Layout>
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Gerador de Vídeos</h2>
        <p className="text-gray-600 mt-2">Crie vídeos automaticamente ou edite com IA.</p>

        <div className="mt-4 flex gap-3">
          <Link href="/create"><a className="px-4 py-2 bg-blue-800 text-white rounded">Criar vídeo automaticamente</a></Link>
          <Link href="/dashboard"><a className="px-4 py-2 border rounded">Meus projetos</a></Link>
        </div>
      </div>
    </Layout>
  )
}
