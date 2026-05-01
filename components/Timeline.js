import { useState } from 'react'

export default function Timeline({ clips = [], onChange }) {
  const [items, setItems] = useState(clips)

  function onDragStart(e, idx) {
    e.dataTransfer.setData('text/plain', String(idx))
  }
  function onDrop(e, idx) {
    const from = Number(e.dataTransfer.getData('text/plain'))
    const to = idx
    const copy = [...items]
    const [moved] = copy.splice(from, 1)
    copy.splice(to, 0, moved)
    setItems(copy)
    onChange && onChange(copy)
  }

  return (
    <div className="border rounded p-2 bg-white">
      <h4 className="font-semibold">Timeline</h4>
      <div className="mt-2">
        {items.map((c, i) => (
          <div key={i} draggable onDragStart={e => onDragStart(e, i)} onDragOver={e => e.preventDefault()} onDrop={e => onDrop(e, i)} className="p-2 mb-2 border rounded flex items-center justify-between">
            <div>
              <div className="font-medium">{c.title || `Clip ${i+1}`}</div>
              <div className="text-xs text-gray-500">{c.type || 'asset'}</div>
            </div>
            <div className="text-xs text-gray-400">drag</div>
          </div>
        ))}
      </div>
    </div>
  )
}
