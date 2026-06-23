'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { LoginModal, RegisterModal } from '@/components/AuthModals'
import { VIP_PLANS } from '@/lib/constants'
import { fmt, recordVisit } from '@/lib/storage'
import AdBanner from '@/components/AdBanner'
import {
  UserPlus, LogIn, Gem, Tv, Banknote, CheckCircle,
  Menu, X, Star, Trophy, Calendar, ArrowRight
} from 'lucide-react'

export default function LandingPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [loginOpen, setLoginOpen]   = useState(false)
  const [regOpen, setRegOpen]       = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    recordVisit()
    if (user) router.push('/dashboard')
  }, [])

  const goDash = () => router.push('/dashboard')

  const HOW_STEPS = [
    { icon: UserPlus,  title: '1. Register',         desc: 'Create your free account. Free users can earn up to ₦1,000 before upgrading.' },
    { icon: Gem,       title: '2. Choose a VIP Plan', desc: 'Upgrade to a VIP level starting from ₦25,000 and unlock higher task rewards.' },
    { icon: Tv,        title: '3. Complete Tasks',    desc: 'Watch 4 videos or listen to music daily. Each task pays directly to your wallet.' },
    { icon: Banknote,  title: '4. Withdraw Friday',  desc: 'Withdraw every Friday 2am–10am. Manager approves within hours.' },
  ]

  const STATS = [
    { num: '₦2.4M+',      lbl: 'Paid to Users' },
    { num: '18,500+',      lbl: 'Active Members' },
    { num: '₦859',         lbl: 'Per Referral Bonus' },
    { num: '4',            lbl: 'Tasks Per Day' },
    { num: 'Every Friday', lbl: 'Withdrawal Day' },
  ]

  return (
    <div>
      {/* NAV */}
      <nav className="flex items-center justify-between px-4 md:px-8 h-16 sticky top-0 z-40"
        style={{ background: '#12121A', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
        <div className="text-xl md:text-2xl font-extrabold gold-text" style={{ fontFamily: 'Syne,sans-serif' }}>
          SOLANA<span style={{ color: '#F5C842' }}>₦</span>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <a className="text-sm cursor-pointer" style={{ color: '#9090A8' }}
            onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })}>Plans</a>
          <a className="text-sm cursor-pointer" style={{ color: '#9090A8' }}
            onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}>How it Works</a>
          <button onClick={() => setLoginOpen(true)}
            className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg"
            style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
            <LogIn size={15} /> Login
          </button>
          <button onClick={() => setRegOpen(true)} className="btn-gold flex items-center gap-2 text-sm px-4 py-2 rounded-lg">
            <UserPlus size={15} /> Register
          </button>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <button onClick={() => setRegOpen(true)} className="btn-gold flex items-center gap-1 text-xs px-3 py-2 rounded-lg">
            <UserPlus size={13} /> Register
          </button>
          <button onClick={() => setMobileMenuOpen(o => !o)}
            style={{ background: 'none', border: 'none', color: '#F5F5F5', cursor: 'pointer' }}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="md:hidden flex flex-col gap-1 px-4 py-3 sticky top-16 z-30"
          style={{ background: '#12121A', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
          <a className="text-sm py-2 cursor-pointer" style={{ color: '#9090A8' }}
            onClick={() => { document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false) }}>Plans</a>
          <a className="text-sm py-2 cursor-pointer" style={{ color: '#9090A8' }}
            onClick={() => { document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false) }}>How it Works</a>
          <button onClick={() => { setLoginOpen(true); setMobileMenuOpen(false) }}
            className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg text-left mt-1"
            style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
            <LogIn size={14} /> Login
          </button>
        </div>
      )}

      {/* HERO */}
      <div className="flex flex-col items-center justify-center text-center px-6 py-24"
        style={{ minHeight: '85vh', position: 'relative' }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212,160,23,0.12) 0%, transparent 70%)' }} />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm mb-8"
            style={{ background: 'rgba(212,160,23,0.12)', border: '1px solid rgba(212,160,23,0.18)', color: '#F5C842' }}>
            <Star size={14} fill="#F5C842" /> Nigeria's #1 Ad-Earning Investment Platform
          </div>
          <h1 className="font-extrabold leading-tight mb-6 mx-auto"
            style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(2.5rem,6vw,5rem)', maxWidth: 800 }}>
            Earn Daily by Watching Ads &amp;<br/>
            <span className="gold-text">Growing Your Wealth</span>
          </h1>
          <p className="mx-auto mb-10 leading-7" style={{ color: '#9090A8', maxWidth: 560, fontSize: '1.1rem' }}>
            Watch videos, listen to music, refer friends — and get paid every Friday. Join thousands of Nigerians already earning on Solana.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button onClick={() => setRegOpen(true)} className="btn-gold flex items-center gap-2 px-8 py-4 rounded-xl text-base">
              Get Started — It's Free <ArrowRight size={18} />
            </button>
            <button onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 rounded-xl text-base" style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
              View VIP Plans
            </button>
          </div>
        </div>
      </div>

      {/* AD BANNER */}
      <div className="px-6 max-w-4xl mx-auto -mt-4 mb-8">
        <AdBanner slot="landing-top" />
      </div>

      {/* STATS */}
      <div className="flex gap-12 justify-center flex-wrap px-6 py-12"
        style={{ background: '#12121A', borderTop: '1px solid rgba(212,160,23,0.18)', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
        {STATS.map(s => (
          <div key={s.lbl} className="text-center">
            <div className="text-3xl font-extrabold gold-text" style={{ fontFamily: 'Syne,sans-serif' }}>{s.num}</div>
            <div className="text-xs mt-1" style={{ color: '#9090A8' }}>{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* HOW IT WORKS */}
      <div id="how" className="px-6 py-20 text-center" style={{ background: '#12121A' }}>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-2">How Solana Works</h2>
          <p className="mb-12" style={{ color: '#9090A8' }}>Simple steps to start earning today</p>
          <div className="grid gap-8" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
            {HOW_STEPS.map(s => {
              const Icon = s.icon
              return (
                <div key={s.title}>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                    style={{ background: 'rgba(212,160,23,0.12)', border: '1px solid rgba(212,160,23,0.2)' }}>
                    <Icon size={24} color="#D4A017" strokeWidth={1.8} />
                  </div>
                  <p className="font-bold mb-2">{s.title}</p>
                  <p className="text-sm" style={{ color: '#9090A8' }}>{s.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* PLANS */}
      <div id="plans" className="px-6 py-20 max-w-6xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center mb-2">VIP Investment Plans</h2>
        <p className="text-center mb-12" style={{ color: '#9090A8' }}>Choose your level — upgrade anytime to earn more</p>
        <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          {VIP_PLANS.map((p, i) => (
            <div key={p.name} className="rounded-2xl p-6 relative transition-all hover:-translate-y-1"
              style={{
                background: '#12121A',
                border: i === 2 ? '2px solid #D4A017' : '1px solid rgba(212,160,23,0.18)',
              }}>
              {i === 2 && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1"
                  style={{ background: 'linear-gradient(135deg,#D4A017,#F5C842)', color: '#000' }}>
                  <Trophy size={11} /> Most Popular
                </div>
              )}
              <Gem size={28} color="#D4A017" strokeWidth={1.5} className="mb-2" />
              <p className="font-bold mb-1" style={{ fontFamily: 'Syne,sans-serif' }}>{p.name}</p>
              <p className="text-2xl font-extrabold mb-1" style={{ color: '#D4A017' }}>
                {p.price === 0 ? '₦0' : fmt(p.price)}{' '}
                <span className="text-xs font-normal" style={{ color: '#9090A8' }}>{p.price === 0 ? 'to start' : 'deposit'}</span>
              </p>
              <ul className="my-4 flex flex-col gap-2 text-sm" style={{ color: '#9090A8' }}>
                {[
                  '4 tasks per day',
                  `${fmt(p.taskReward)} per task`,
                  `Min withdraw: ${p.price === 0 ? '₦1,000 (cap)' : fmt(p.minWithdraw)}`,
                  '₦859 per referral',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle size={13} color="#22C55E" /> {item}
                  </li>
                ))}
              </ul>
              <button onClick={() => setRegOpen(true)}
                className={`w-full py-2 rounded-lg text-sm ${i === 0 ? '' : 'btn-gold'}`}
                style={i === 0 ? { border: '1px solid rgba(212,160,23,0.18)' } : {}}>
                {i === 0 ? 'Start Free' : `Get ${p.label}`}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center py-8 px-6" style={{ background: '#12121A', borderTop: '1px solid rgba(212,160,23,0.18)' }}>
        <p className="text-xs" style={{ color: '#9090A8' }}>
          © 2025 Solana Investment Platform · All rights reserved ·{' '}
          <span style={{ color: '#D4A017' }}>support@solanainvest.ng</span>
        </p>
      </div>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)}
        onSwitch={() => { setLoginOpen(false); setRegOpen(true) }}
        onSuccess={() => { setLoginOpen(false); goDash() }} />
      <RegisterModal open={regOpen} onClose={() => setRegOpen(false)}
        onSwitch={() => { setRegOpen(false); setLoginOpen(true) }}
        onSuccess={() => { setRegOpen(false); goDash() }} />
    </div>
  )
}
