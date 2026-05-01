import React from 'react'

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'px-4 py-2 rounded-md transition hover-lift'
  if (variant === 'primary') return <button className={`${base} btn-primary ${className}`} {...props}>{children}</button>
  if (variant === 'ghost') return <button className={`${base} btn-ghost ${className}`} {...props}>{children}</button>
  return <button className={`${base} soft-input ${className}`} {...props}>{children}</button>
}
