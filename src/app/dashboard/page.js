'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { VIP_PLANS } from '@/lib/constants'
import Sidebar from '@/components/dashboard/Sidebar'
import Overview from '@/components/dashboard/Overview'
import Tasks from '@/components/dashboard/Tasks'
import Withdraw from '@/components/dashboard/Withdraw'
import Deposit from '@/components/dashboard/Deposit'
import Referral from '@/components/dashboard/Referral'
import Upgrade from '@/components/dashboard/Upgrade'
import History from '@/components/dashboard/History'
import { Menu } from 'lucide-react'

const TITLES = {
  overview: 'Dashboard Overview', tasks: 'My Daily Tasks',   withdraw: 'Withdraw Funds',
  deposit:  'Make a Deposit',     referral: 'Referral Program', upgrade: 'Upgrade VIP Level',
  history:  'Transaction History',
}

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [section, setSection]     = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => { if (!user) router.push('/') }, [user])

  if (!user) return (
    <div className="flex items-center justify-center min-h-screen text-sm" style={{ color: '#9090A8' }}>Loading…</div>
  )

  const vip = VIP_PLANS[user.vipLevel]

  const renderSection = () => {
    switch (section) {
      case 'tasks':    return <Tasks />
      case 'withdraw': return <Withdraw />
      case 'deposit':  return <Deposit />
      case 'referral': return <Referral />
      case 'upgrade':  return <Upgrade onNavigate={setSection} />
      case 'history':  return <History />
      default:         return <Overview />
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-60 flex-shrink-0">
        <Sidebar active={section} onChange={setSection} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" style={{ background: 'rgba(0,0,0,0.6)' }}
          onClick={() => setMobileOpen(false)}>
          <div className="w-64 h-full" onClick={e => e.stopPropagation()}>
            <Sidebar active={section} onChange={setSection} mobile onCloseMobile={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto min-w-0">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button className="md:hidden flex-shrink-0" onClick={() => setMobileOpen(true)}
              style={{ background: 'none', border: 'none', color: '#F5F5F5', cursor: 'pointer' }}>
              <Menu size={24} />
            </button>
            <h2 className="text-lg md:text-2xl font-bold truncate">{TITLES[section]}</h2>
          </div>
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            <span className="btn-gold rounded-full px-3 md:px-4 py-1 text-xs font-bold whitespace-nowrap">{vip.label}</span>
            <span className="text-sm hidden sm:block" style={{ color: '#9090A8' }}>{user.name.split(' ')[0]}</span>
          </div>
        </div>
        {renderSection()}
      </div>
    </div>
  )
}
