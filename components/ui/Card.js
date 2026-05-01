import React from 'react'

export default function Card({ children, className = '' }) {
  return (
    <div className={`soft-card p-4 ${className}`} style={{ background: 'var(--surface)' }}>
      {children}
    </div>
  )
}
