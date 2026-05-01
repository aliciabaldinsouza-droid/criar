import React from 'react'

export default function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'rgba(8,10,12,0.35)' }}>
      <div className="soft-modal" style={{ width: 720 }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="btn-ghost">Fechar</button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}
