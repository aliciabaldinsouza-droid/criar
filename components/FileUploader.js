import { useState } from 'react'
import axios from 'axios'

export default function FileUploader({ onUploaded, projectId }) {
  const [drag, setDrag] = useState(false)

  async function uploadFile(file) {
    const reader = new FileReader()
    reader.onload = async () => {
      const b64 = reader.result.split(',')[1]
      const res = await axios.post('/api/uploads/upload', { filename: file.name, data: b64, title: file.name, type: file.type, projectId }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      onUploaded && onUploaded(res.data)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className={`p-4 border rounded ${drag ? 'bg-gray-50' : ''}`} onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) uploadFile(f) }}>
      <input type="file" onChange={e => uploadFile(e.target.files[0])} />
      <div className="text-sm text-gray-500 mt-2">Arraste e solte arquivos (áudio, imagem, vídeo) ou clique para selecionar.</div>
    </div>
  )
}
