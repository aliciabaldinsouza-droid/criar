import React from 'react'

export default function Topbar({ children }) {
  return (
    <div className="w-full flex items-center justify-between px-4 py-3 bg-transparent" style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.6)' }}>
      <div className="flex items-center gap-3">
        <button className="text-sm px-2 py-1 rounded hover-lift">🏠 Workspace</button>
        <div className="text-sm" style={{ color: 'var(--muted)' }}>/</div>
        <div className="text-sm font-medium">Editor</div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <input placeholder="Buscar" className="soft-input" />
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost">Preview</button>
          <button className="btn-primary">Criar</button>
        </div>
      </div>
    </div>
  )
}
