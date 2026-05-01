import { useEffect, useState } from 'react'

export default function MediaLibrary() {
  const [items, setItems] = useState([])

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/projects')
        if (res.ok) {
          const json = await res.json()
          setItems(json.projects || [])
        }
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [])

  return (
    <div className="mt-4">
      <h3 className="font-semibold">Biblioteca</h3>
      <div className="grid grid-cols-3 gap-4 mt-3">
        {items.map(i => (
          <div key={i._id} className="border p-2 rounded">
            <div className="text-sm font-medium">{i.title}</div>
            {i.videoPath && <a className="text-blue-700" href={i.videoPath} download>Baixar vídeo</a>}
            {i.media && i.media.map(m => (
              <div key={m} className="text-xs text-gray-600">{m}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
