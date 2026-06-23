'use client'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard, PlaySquare, ArrowDownToLine,
  CreditCard, Users, TrendingUp, ClipboardList, LogOut
} from 'lucide-react'

const ITEMS = [
  { id: 'overview', icon: LayoutDashboard,    label: 'Dashboard'   },
  { id: 'tasks',    icon: PlaySquare,         label: 'My Tasks'    },
  { id: 'withdraw', icon: ArrowDownToLine,    label: 'Withdraw'    },
  { id: 'deposit',  icon: CreditCard,         label: 'Deposit'     },
  { id: 'referral', icon: Users,              label: 'Referrals'   },
  { id: 'upgrade',  icon: TrendingUp,         label: 'Upgrade VIP' },
  { id: 'history',  icon: ClipboardList,      label: 'History'     },
]

export default function Sidebar({ active, onChange, mobile, onCloseMobile }) {
  const { logout } = useAuth()

  return (
    <div className="flex flex-col gap-1 p-5 h-full"
      style={{ background: '#12121A', borderRight: '1px solid rgba(212,160,23,0.18)' }}>
      <div className="text-2xl font-extrabold mb-6 gold-text" style={{ fontFamily: 'Syne,sans-serif' }}>
        SOLANA<span style={{ color: '#F5C842' }}>₦</span>
      </div>

      {ITEMS.map(item => {
        const Icon = item.icon
        return (
          <button key={item.id}
            className={`sidebar-item${active === item.id ? ' active' : ''}`}
            onClick={() => { onChange(item.id); if (mobile) onCloseMobile?.() }}>
            <Icon size={18} strokeWidth={1.8} />
            {item.label}
          </button>
        )
      })}

      <div className="mt-auto">
        <button className="sidebar-item" onClick={logout}>
          <LogOut size={18} strokeWidth={1.8} />
          Logout
        </button>
      </div>
    </div>
  )
}
