'use client'
import { useAuth } from '@/context/AuthContext'
import { VIP_PLANS } from '@/lib/constants'
import { fmt } from '@/lib/storage'
import { Gem, CheckCircle, ArrowUpRight } from 'lucide-react'

export default function Upgrade({ onNavigate }) {
  const { user, showToast } = useAuth()

  const goUpgrade = (plan) => {
    showToast(`Selected ${plan.name} — go to Deposit to pay ${fmt(plan.price)}`, 'info')
    onNavigate('deposit')
  }

  return (
    <div className="fadeInUp">
      <div className="panel">
        <div className="flex items-center gap-2 mb-2">
          <ArrowUpRight size={18} color="#D4A017" />
          <p className="font-bold">Upgrade Your VIP Level</p>
        </div>
        <p className="text-sm mb-5" style={{ color: '#9090A8' }}>
          Upgrading increases your daily task reward and minimum withdrawal limit. Pay via Paystack on the Deposit page.
        </p>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
          {VIP_PLANS.map((p, i) => {
            const isCurrent = user.vipLevel === i
            const isLower   = i < user.vipLevel
            return (
              <div key={p.name} className="rounded-2xl p-5 text-center"
                style={{
                  background: isCurrent ? 'rgba(212,160,23,0.05)' : '#1A1A26',
                  border: isCurrent ? '2px solid #D4A017' : '1px solid rgba(212,160,23,0.18)',
                }}>
                <Gem size={28} color="#D4A017" strokeWidth={1.5} className="mx-auto mb-2" />
                <p className="font-bold mb-1" style={{ fontFamily: 'Syne,sans-serif' }}>{p.name}</p>
                <p className="text-xl font-extrabold mb-3" style={{ color: '#D4A017' }}>
                  {p.price === 0 ? 'Free' : fmt(p.price)}
                </p>
                <div className="text-xs mb-4 leading-7" style={{ color: '#9090A8' }}>
                  Task Reward: <strong style={{ color: '#D4A017' }}>{fmt(p.taskReward)}</strong><br/>
                  Min Withdraw: <strong>{p.minWithdraw > 0 ? fmt(p.minWithdraw) : 'No minimum'}</strong><br/>
                  Tasks/day: <strong>4</strong>
                </div>
                {isCurrent ? (
                  <button disabled className="w-full py-2 rounded-lg text-xs flex items-center justify-center gap-1 opacity-70"
                    style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
                    <CheckCircle size={12} color="#D4A017" /> Current Plan
                  </button>
                ) : isLower ? (
                  <button disabled className="w-full py-2 rounded-lg text-xs opacity-40"
                    style={{ border: '1px solid rgba(212,160,23,0.18)' }}>Already Upgraded</button>
                ) : (
                  <button onClick={() => goUpgrade(p)} className="btn-gold w-full py-2 rounded-lg text-xs flex items-center justify-center gap-1">
                    <ArrowUpRight size={13} /> Upgrade to {p.label}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
