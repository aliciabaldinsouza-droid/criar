import React from 'react'

const items = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'projects', label: 'Projetos', icon: '📁' },
  { key: 'library', label: 'Biblioteca', icon: '🖼️' },
  { key: 'narration', label: 'Narração', icon: '🎙️' },
  { key: 'settings', label: 'Configurações', icon: '⚙️' }
]

export default function Sidebar() {
  return (
    <div className="h-screen sticky top-0 w-60 p-4" style={{ background: 'transparent' }}>
      <div className="mb-6">
        <div className="text-2xl font-semibold" style={{ color: 'var(--text)' }}>AI Creative Studio</div>
        <div className="text-sm" style={{ color: 'var(--muted)' }}>Crie vídeos e narrativas com IA</div>
      </div>

      <nav className="space-y-1">
        {items.map(i => (
          <a key={i.key} className="flex items-center gap-3 p-2 rounded hover:bg-[#f3f4f6] hover-lift soft-card" href={`#${i.key}`}>
            <div style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, background: 'rgba(74,111,165,0.08)' }}>{i.icon}</div>
            <div>
              <div style={{ color: 'var(--text)' }}>{i.label}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Explorar</div>
            </div>
          </a>
        ))}
      </nav>

      <div className="mt-6">
        <div className="text-xs" style={{ color: 'var(--muted)' }}>Versão Beta</div>
      </div>
    </div>
  )
}
