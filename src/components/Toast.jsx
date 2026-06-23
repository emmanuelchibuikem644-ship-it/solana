'use client'
import { useAuth } from '@/context/AuthContext'

export default function Toast() {
  const { toast } = useAuth()
  if (!toast) return null

  const colors = {
    success: 'border-green-500 text-green-400',
    error:   'border-red-500 text-red-400',
    info:    'border-yellow-500 text-yellow-300',
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 max-w-xs rounded-xl border px-5 py-3 text-sm font-medium shadow-2xl fadeInUp
      bg-[#12121A] ${colors[toast.type] || colors.info}`}>
      {toast.msg}
    </div>
  )
}
