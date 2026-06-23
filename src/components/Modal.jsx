'use client'
import { useEffect } from 'react'

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md rounded-2xl p-7 fadeInUp max-h-[90vh] overflow-y-auto"
        style={{ background: '#12121A', border: '1px solid rgba(212,160,23,0.18)' }}>
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="text-2xl leading-none cursor-pointer"
            style={{ color: '#9090A8', background: 'none', border: 'none' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
