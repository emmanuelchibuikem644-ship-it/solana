'use client'
import { useAuth } from '@/context/AuthContext'
import { VIP_PLANS } from '@/lib/constants'
import { fmt } from '@/lib/storage'
import { Wallet, CheckSquare, TrendingUp, ArrowUpRight, Bell, Clock, Tv, Users, Gem, Info } from 'lucide-react'

export default function Overview() {
  const { user } = useAuth()
  const vip = VIP_PLANS[user.vipLevel]

  const STATS = [
    { label: 'Withdrawable Balance', value: fmt(user.balance),           color: '#D4A017', icon: Wallet },
    { label: 'Tasks Done Today',     value: `${user.tasksDoneToday} / 4`, color: '#F5F5F5', icon: CheckSquare },
    { label: 'Today Earnings',       value: fmt(user.todayEarnings),     color: '#22C55E', icon: TrendingUp },
    { label: 'Total Withdrawn',      value: fmt(user.totalWithdrawn),    color: '#9090A8', icon: ArrowUpRight },
  ]

  const NOTICES = [
    { icon: Clock,  text: <><strong>Withdrawal Window:</strong> Every Friday 2:00 AM – 10:00 AM</> },
    { icon: Wallet, text: <><strong>Your Min Withdrawal:</strong> {vip.minWithdraw > 0 ? `${fmt(vip.minWithdraw)} (${vip.label})` : `No minimum (${vip.label})`}</> },
    { icon: Tv,     text: <><strong>Daily Tasks:</strong> Complete 4 tasks per day to maximise earnings</> },
    { icon: Users,  text: <><strong>Referral Bonus:</strong> ₦859 for every friend you invite</> },
  ]

  return (
    <div className="fadeInUp">
      {/* VIP Investment — display-only, separate from withdrawable balance */}
      {(user.vipInvestedAmount || 0) > 0 && (
        <div className="rounded-2xl p-5 mb-5"
          style={{ background: 'linear-gradient(135deg,rgba(212,160,23,0.12),rgba(212,160,23,0.03))', border: '1px solid rgba(212,160,23,0.3)' }}>
          <div className="flex items-center gap-2 mb-1">
            <Gem size={16} color="#D4A017" />
            <p className="text-xs font-semibold" style={{ color: '#9090A8' }}>YOUR VIP INVESTMENT</p>
          </div>
          <p className="text-3xl font-extrabold mb-2" style={{ color: '#D4A017', fontFamily: 'Syne,sans-serif' }}>
            {fmt(user.vipInvestedAmount)}
          </p>
          <div className="flex items-start gap-2 text-xs leading-5" style={{ color: '#9090A8' }}>
            <Info size={13} className="mt-0.5 flex-shrink-0" />
            <span>
              This is the total you've paid to unlock <strong style={{ color: '#F5C842' }}>{vip.label}</strong>'s
              higher task rewards — it confirms your payment went through. This amount itself isn't
              withdrawable; only money you earn from completing tasks and referrals can be withdrawn.
            </span>
          </div>
        </div>
      )}

      <div className="grid gap-3 mb-5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
        {STATS.map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-center gap-2 mb-1">
                <Icon size={14} color={s.color} />
                <p className="text-xs font-semibold" style={{ color: '#9090A8' }}>{s.label}</p>
              </div>
              <p className="text-2xl font-bold" style={{ color: s.color, fontFamily: 'Syne,sans-serif' }}>{s.value}</p>
            </div>
          )
        })}
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={16} color="#D4A017" />
          <p className="font-bold">Notice Board</p>
        </div>
        <div className="rounded-xl p-4 leading-8"
          style={{ background: 'rgba(212,160,23,0.08)', border: '1px solid rgba(212,160,23,0.2)' }}>
          {NOTICES.map(({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-start gap-2 text-sm" style={{ color: '#F5C842' }}>
              <Icon size={14} className="mt-1 flex-shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} color="#D4A017" />
          <p className="font-bold">Earnings Snapshot</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl p-4 text-center" style={{ background: '#1A1A26' }}>
            <p className="text-xl font-bold" style={{ color: '#D4A017', fontFamily: 'Syne,sans-serif' }}>{fmt(user.todayEarnings)}</p>
            <p className="text-xs mt-1" style={{ color: '#9090A8' }}>Earned Today</p>
          </div>
          <div className="rounded-xl p-4 text-center" style={{ background: '#1A1A26' }}>
            <p className="text-xl font-bold" style={{ color: '#22C55E', fontFamily: 'Syne,sans-serif' }}>{fmt(user.weekEarnings)}</p>
            <p className="text-xs mt-1" style={{ color: '#9090A8' }}>This Week</p>
          </div>
        </div>
      </div>
    </div>
  )
}
