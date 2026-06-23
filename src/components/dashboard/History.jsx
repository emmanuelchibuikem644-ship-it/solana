'use client'
import { useAuth } from '@/context/AuthContext'
import { fmt } from '@/lib/storage'
import { ClipboardList, ArrowUpRight, ArrowDownLeft } from 'lucide-react'

export default function History() {
  const { user } = useAuth()
  const hist = user.txHistory || []

  return (
    <div className="fadeInUp">
      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <ClipboardList size={18} color="#D4A017" />
          <p className="font-bold">Transaction History</p>
        </div>
        {hist.length === 0 ? (
          <p className="text-center py-6 text-sm" style={{ color: '#9090A8' }}>No transactions yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                {['Date','Type','Amount','Note'].map(h => (
                  <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {hist.slice(0, 50).map((h, i) => {
                  const isPositive = h.amount > 0
                  return (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="py-2 px-2 text-xs">{h.date}</td>
                      <td className="py-2 px-2 text-xs">{h.type}</td>
                      <td className="py-2 px-2">
                        <span className="flex items-center gap-1 font-bold text-sm"
                          style={{ color: isPositive ? '#22C55E' : '#EF4444' }}>
                          {isPositive
                            ? <ArrowDownLeft size={12} />
                            : <ArrowUpRight size={12} />}
                          {isPositive ? '+' : ''}{fmt(Math.abs(h.amount))}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{h.note}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
