'use client'
import { useAuth } from '@/context/AuthContext'
import { fmt } from '@/lib/storage'
import { REFERRAL_BONUS as BONUS } from '@/lib/constants'
import { Users, Copy, Link, MessageCircle, Send, Gift } from 'lucide-react'

export default function Referral() {
  const { user, showToast } = useAuth()
  const link = `https://solanainvest.ng/ref/${user.refCode}`

  const copy    = () => navigator.clipboard.writeText(link).then(() => showToast('Referral link copied!', 'success'))
  const shareWA = () => window.open(`https://wa.me/?text=${encodeURIComponent('Join me on Solana Investment and start earning daily! ' + link)}`)
  const shareTG = () => window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('Earn daily on Solana Investment!')}`)

  return (
    <div className="fadeInUp">
      <div className="panel">
        <div className="flex items-center gap-2 mb-3">
          <Users size={18} color="#D4A017" />
          <p className="font-bold">Your Referral Program</p>
        </div>
        <div className="flex items-start gap-2 rounded-xl p-4 text-sm mb-4 leading-7"
          style={{ background: 'rgba(212,160,23,0.08)', border: '1px solid rgba(212,160,23,0.2)', color: '#F5C842' }}>
          <Gift size={15} className="mt-1 flex-shrink-0" />
          <span>You earn <strong>{fmt(BONUS)}</strong> for every person who registers using your referral link. No limit!</span>
        </div>
        <p className="text-xs mb-2" style={{ color: '#9090A8' }}>Your Referral Link:</p>
        <div className="flex items-center gap-3 rounded-xl p-4 mb-5"
          style={{ background: '#1A1A26', border: '1px solid rgba(212,160,23,0.18)' }}>
          <span className="flex-1 text-sm font-mono break-all" style={{ color: '#D4A017' }}>{link}</span>
          <button onClick={copy} className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs flex-shrink-0"
            style={{ background: '#22223A', border: '1px solid rgba(212,160,23,0.18)', color: '#9090A8' }}>
            <Copy size={12} /> Copy
          </button>
        </div>
        <p className="text-sm font-semibold mb-3">Share on:</p>
        <div className="flex gap-3 flex-wrap">
          <button onClick={shareWA} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
            <MessageCircle size={15} color="#22C55E" /> WhatsApp
          </button>
          <button onClick={shareTG} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
            <Send size={15} color="#3B82F6" /> Telegram
          </button>
          <button onClick={copy} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
            <Link size={15} color="#D4A017" /> Copy Link
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} color="#D4A017" />
          <p className="font-bold">Referral Earnings</p>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { value: (user.referrals||[]).length, label: 'Total Referrals', color: '#22C55E' },
            { value: fmt(user.refEarnings),        label: 'Ref Earnings',   color: '#D4A017' },
            { value: fmt(BONUS),                   label: 'Per Referral',   color: '#3B82F6' },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: '#1A1A26' }}>
              <p className="text-xl font-bold" style={{ color: s.color, fontFamily: 'Syne,sans-serif' }}>{s.value}</p>
              <p className="text-xs mt-1" style={{ color: '#9090A8' }}>{s.label}</p>
            </div>
          ))}
        </div>
        {(user.referrals || []).length === 0 ? (
          <p className="text-center py-6 text-sm" style={{ color: '#9090A8' }}>No referrals yet — share your link!</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
              {['Name','Date Joined','Bonus'].map(h => <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>)}
            </tr></thead>
            <tbody>
              {user.referrals.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td className="py-2 px-2">{r.name}</td>
                  <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{r.date}</td>
                  <td className="py-2 px-2 font-bold" style={{ color: '#22C55E' }}>{fmt(r.bonus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
