'use client'
import { useState, useEffect } from 'react'
import { getAdStats, fmt, getUsers, saveUser } from '@/lib/storage'
import { adminApi } from '@/lib/api'
import { ADMIN_EMAIL, ADMIN_PASS, AD_REVENUE_PER_TASK, AD_REVENUE_PER_VISIT } from '@/lib/constants'
import {
  BarChart2, Users, Eye, CheckCircle, XCircle, Clock,
  TrendingUp, Wallet, Activity, ShieldCheck, ShieldAlert, LogOut,
  ChevronDown, ChevronUp, RefreshCw, Flag, Ban, KeyRound, RotateCcw, AlertTriangle
} from 'lucide-react'

export default function AdminPage() {
  const [authed, setAuthed]     = useState(false)
  const [email, setEmail]       = useState('')
  const [pass, setPass]         = useState('')
  const [error, setError]       = useState('')
  const [stats, setStats]       = useState(null)
  const [users, setUsers]       = useState({})
  const [tab, setTab]           = useState('overview')   // overview | users | withdrawals | events | security
  const [expandUser, setExpandUser] = useState(null)
  const [toast, setToast]       = useState(null)

  // Security tab state
  const [activity, setActivity]         = useState([])
  const [activityMinutes, setActivityMinutes] = useState(60)
  const [securityModal, setSecurityModal]     = useState(null) // {type, user}
  const [reasonInput, setReasonInput]         = useState('')
  const [restoreAmount, setRestoreAmount]     = useState('')
  const [restoreTxId, setRestoreTxId]         = useState('')

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const refresh = () => {
    setStats(getAdStats())
    setUsers(getUsers())
  }

  useEffect(() => {
    if (authed) refresh()
  }, [authed])

  // ── Login ────────────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4"
        style={{ background: '#0A0A0F' }}>
        <div className="panel max-w-sm w-full">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck size={28} color="#D4A017" />
            <div>
              <p className="font-bold text-lg">Admin Login</p>
              <p className="text-xs" style={{ color: '#9090A8' }}>Solana Investment Platform</p>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>Email</label>
            <input type="email" placeholder="Admin email" value={email}
              onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="mb-2">
            <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>Password</label>
            <input type="password" placeholder="Admin password" value={pass}
              onChange={e => setPass(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') tryLogin() }} />
          </div>
          {error && <p className="text-xs mb-3" style={{ color: '#EF4444' }}>{error}</p>}
          <button className="btn-gold w-full py-3 rounded-xl text-sm mt-3" onClick={tryLogin}>
            Login to Admin Panel
          </button>
          <p className="text-xs mt-3 text-center" style={{ color: '#9090A8' }}>
            Credentials set in <code>.env.local</code>
          </p>
        </div>
      </div>
    )

    function tryLogin() {
      if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
        setError(''); setAuthed(true)
      } else {
        setError('Invalid email or password')
      }
    }
  }

  // ── Derived data ─────────────────────────────────────────────────────────
  const userList = Object.entries(users)
  const totalUsers = userList.length
  const totalRevenue = (stats?.totalTaskRevenue || 0) + (stats?.totalVisitRevenue || 0)
  const totalUserBalances = userList.reduce((sum, [, u]) => sum + (u.balance || 0), 0)

  const pendingWithdrawals = []
  userList.forEach(([em, u]) => {
    ;(u.withdrawHistory || []).forEach((w, idx) => {
      if (w.status === 'Processing') {
        pendingWithdrawals.push({ ...w, userEmail: em, userName: u.name, widx: idx })
      }
    })
  })

  const approveWithdrawal = (userEmail, widx) => {
    const u = { ...users[userEmail] }
    const wh = [...(u.withdrawHistory || [])]
    wh[widx] = { ...wh[widx], status: 'Approved' }
    u.withdrawHistory = wh
    u.totalWithdrawn = (u.totalWithdrawn || 0) + wh[widx].amount
    saveUser(userEmail, u)
    refresh()
    showToast('Withdrawal approved!')
  }

  const declineWithdrawal = (userEmail, widx) => {
    const u = { ...users[userEmail] }
    const wh = [...(u.withdrawHistory || [])]
    const amt = wh[widx].amount
    wh[widx] = { ...wh[widx], status: 'Declined' }
    u.withdrawHistory = wh
    // refund balance
    u.balance = (u.balance || 0) + amt
    saveUser(userEmail, u)
    refresh()
    showToast('Withdrawal declined — balance refunded.', 'error')
  }

  // ── Fraud control: terminate / reinstate / restore ─────────────────────
  // NOTE: these currently operate on the localStorage user object so the
  // panel works end-to-end today. Once the frontend is wired to Django
  // (see lib/api.js -> adminApi), swap the body of each function for the
  // matching adminApi call (terminateUser / reinstateUser / restoreBalance)
  // — the buttons, modal, and audit-log UI below are already built for it.

  const terminateUser = (userEmail, reason) => {
    const u = { ...users[userEmail] }
    u.isTerminated = true
    u.terminationReason = reason
    u.terminatedAt = new Date().toISOString()
    // Cancel any pending withdrawals and refund them back into the
    // (now-frozen) balance, exactly like the Django backend does.
    const wh = [...(u.withdrawHistory || [])]
    let refunded = 0
    const updatedWh = wh.map(w => {
      if (w.status === 'Processing') {
        refunded += w.amount
        return { ...w, status: 'Declined', adminNote: `Auto-cancelled: account terminated (${reason})` }
      }
      return w
    })
    u.withdrawHistory = updatedWh
    u.balance = (u.balance || 0) + refunded
    saveUser(userEmail, u)
    logSecurityAction('USER_TERMINATED', userEmail, reason)
    refresh()
    showToast(`${u.name} terminated. Login blocked, pending withdrawals cancelled.`, 'error')
    setSecurityModal(null)
    setReasonInput('')
  }

  const reinstateUser = (userEmail) => {
    const u = { ...users[userEmail] }
    u.isTerminated = false
    u.terminationReason = ''
    saveUser(userEmail, u)
    logSecurityAction('USER_REINSTATED', userEmail, '')
    refresh()
    showToast(`${u.name} reinstated — can log in again.`)
  }

  const restoreUserBalance = (userEmail, newBalance, reason) => {
    const u = { ...users[userEmail] }
    const oldBalance = u.balance || 0
    u.balance = newBalance
    u.txHistory = [
      { date: new Date().toLocaleDateString(), type: 'Balance Restored', amount: newBalance - oldBalance, note: reason },
      ...(u.txHistory || []),
    ]
    saveUser(userEmail, u)
    logSecurityAction('BALANCE_RESTORED', userEmail, `${reason} (₦${oldBalance} → ₦${newBalance})`)
    refresh()
    showToast(`${u.name}'s balance restored to ${fmt(newBalance)}.`)
    setSecurityModal(null)
    setReasonInput('')
    setRestoreAmount('')
  }

  const logSecurityAction = (action, userEmail, detail) => {
    const log = JSON.parse(localStorage.getItem('solana_audit_log') || '[]')
    log.unshift({ action, targetUser: userEmail, detail, time: new Date().toISOString() })
    localStorage.setItem('solana_audit_log', JSON.stringify(log.slice(0, 200)))
  }

  const getAuditLog = () => JSON.parse(localStorage.getItem('solana_audit_log') || '[]')

  const TABS = [
    { id: 'overview',    label: 'Overview',    icon: BarChart2 },
    { id: 'users',       label: `Users (${totalUsers})`, icon: Users },
    { id: 'withdrawals', label: `Withdrawals (${pendingWithdrawals.length})`, icon: Wallet },
    { id: 'events',      label: 'Ad Events',   icon: Activity },
    { id: 'security',    label: 'Security',    icon: ShieldAlert },
  ]

  return (
    <div style={{ background: '#0A0A0F', minHeight: '100vh' }}>
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl px-5 py-3 text-sm font-medium shadow-2xl"
          style={{
            background: '#12121A',
            border: `1px solid ${toast.type === 'error' ? '#EF4444' : '#22C55E'}`,
            color: toast.type === 'error' ? '#EF4444' : '#22C55E',
          }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 sticky top-0 z-40"
        style={{ background: '#12121A', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
        <div className="flex items-center gap-3">
          <ShieldCheck size={22} color="#D4A017" />
          <span className="font-bold text-lg" style={{ fontFamily: 'Syne,sans-serif' }}>Admin Panel</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={refresh} className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
            style={{ border: '1px solid rgba(212,160,23,0.18)', color: '#9090A8' }}>
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={() => setAuthed(false)} className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
            style={{ border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444' }}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      </div>

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map(t => {
            const Icon = t.icon
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: tab === t.id ? 'rgba(212,160,23,0.12)' : '#12121A',
                  border: tab === t.id ? '1px solid #D4A017' : '1px solid rgba(212,160,23,0.18)',
                  color: tab === t.id ? '#D4A017' : '#9090A8',
                }}>
                <Icon size={15} />
                {t.label}
              </button>
            )
          })}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <>
            {(() => {
              const totalVipRevenue = userList.reduce((sum, [, u]) => sum + (u.depositHistory || [])
                .filter(d => d.status === 'Confirmed')
                .reduce((s, d) => s + (d.amount || 0), 0), 0)
              return (
                <div className="rounded-2xl p-5 mb-6" style={{ background: 'linear-gradient(135deg,rgba(212,160,23,0.12),rgba(212,160,23,0.03))', border: '2px solid rgba(212,160,23,0.3)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Wallet size={18} color="#D4A017" />
                    <p className="text-sm font-semibold" style={{ color: '#9090A8' }}>TOTAL SITE REVENUE — Real money collected from every VIP upgrade, every user</p>
                  </div>
                  <p className="text-4xl font-extrabold mb-3" style={{ color: '#D4A017', fontFamily: 'Syne,sans-serif' }}>{fmt(totalVipRevenue)}</p>
                  <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' }}>
                    <div>
                      <p className="text-xs" style={{ color: '#9090A8' }}>You owe users</p>
                      <p className="font-bold" style={{ color: '#EF4444' }}>{fmt(totalUserBalances)}</p>
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#9090A8' }}>Net (revenue − owed)</p>
                      <p className="font-bold" style={{ color: '#22C55E' }}>{fmt(totalVipRevenue - totalUserBalances)}</p>
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#9090A8' }}>Total users registered</p>
                      <p className="font-bold">{totalUsers}</p>
                    </div>
                  </div>
                  <p className="text-xs mt-3" style={{ color: '#9090A8' }}>
                    This is real Flutterwave-confirmed money, separate from the ad-revenue estimate below.
                    (Connects to <code>/api/wallet/admin/revenue/</code> once the backend is wired up — you'll
                    be able to withdraw this any day, no Friday restriction.)
                  </p>
                </div>
              )
            })()}

            <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
              {[
                { icon: TrendingUp,  label: 'Total Ad Revenue (Est.)', value: fmt(totalRevenue),          color: '#D4A017' },
                { icon: Activity,    label: `Task Revenue (${fmt(AD_REVENUE_PER_TASK)}/task)`, value: fmt(stats?.totalTaskRevenue), sub: `${stats?.totalTasksWatched || 0} tasks watched`, color: '#22C55E' },
                { icon: Eye,         label: `Visit Revenue (${fmt(AD_REVENUE_PER_VISIT)}/visit)`, value: fmt(stats?.totalVisitRevenue), sub: `${stats?.totalVisits || 0} visits`, color: '#3B82F6' },
                { icon: Wallet,      label: 'User Balances (Owed)',    value: fmt(totalUserBalances),       color: '#EF4444' },
                { icon: Users,       label: 'Registered Users',        value: totalUsers,                   color: '#A855F7' },
                { icon: Clock,       label: 'Pending Withdrawals',     value: pendingWithdrawals.length,    color: '#F59E0B' },
              ].map(s => {
                const Icon = s.icon
                return (
                  <div key={s.label} className="stat-card">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon size={15} color={s.color} />
                      <p className="text-xs font-semibold" style={{ color: '#9090A8' }}>{s.label}</p>
                    </div>
                    <p className="text-2xl font-bold" style={{ color: s.color, fontFamily: 'Syne,sans-serif' }}>{s.value}</p>
                    {s.sub && <p className="text-xs mt-1" style={{ color: '#9090A8' }}>{s.sub}</p>}
                  </div>
                )
              })}
            </div>

            {/* Revenue note */}
            <div className="rounded-xl p-4 text-sm mb-6 leading-7"
              style={{ background: 'rgba(212,160,23,0.08)', border: '1px solid rgba(212,160,23,0.2)', color: '#F5C842' }}>
              <strong>How your ad income works:</strong> The revenue figures above are <em>estimates</em> based on the rates in
              your <code>.env.local</code>. Your <strong>actual</strong> income arrives directly from your ad network
              (AdSense, Adsterra, Monetag) on their payout schedule — monthly for AdSense, weekly/bi-weekly for Adsterra/Monetag.
              Use this dashboard to compare estimated ad income vs. what you owe users in withdrawals.
            </div>
          </>
        )}

        {/* ── USERS ── */}
        {tab === 'users' && (
          <div className="panel">
            <div className="flex items-center gap-2 mb-5">
              <Users size={18} color="#D4A017" />
              <p className="font-bold">{totalUsers} Registered Users</p>
            </div>
            {totalUsers === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: '#9090A8' }}>No users registered yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                      {['#', 'Name', 'Email', 'Password', 'VIP', 'Balance', 'Referrals', 'Status', ''].map(h => (
                        <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {userList.map(([em, u], idx) => (
                      <>
                        <tr key={em} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{idx + 1}</td>
                          <td className="py-2 px-2 font-semibold">{u.name}</td>
                          <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{em}</td>
                          <td className="py-2 px-2">
                            <code className="text-xs rounded px-2 py-1" style={{ background: '#22223A', color: '#F5C842' }}>
                              {u.pass}
                            </code>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-xs px-2 py-1 rounded-lg font-bold"
                              style={{ background: 'rgba(212,160,23,0.12)', color: '#D4A017' }}>
                              VIP {u.vipLevel}
                            </span>
                          </td>
                          <td className="py-2 px-2 font-bold" style={{ color: '#22C55E' }}>{fmt(u.balance)}</td>
                          <td className="py-2 px-2 text-xs">{(u.referrals || []).length}</td>
                          <td className="py-2 px-2">
                            {u.isTerminated ? (
                              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg font-semibold w-fit"
                                style={{ background: 'rgba(239,68,68,0.15)', color: '#EF4444' }}>
                                <Ban size={11} /> Terminated
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg font-semibold w-fit"
                                style={{ background: 'rgba(34,197,94,0.12)', color: '#22C55E' }}>
                                <CheckCircle size={11} /> Active
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-2">
                            <div className="flex gap-1.5 items-center">
                              {u.isTerminated ? (
                                <button
                                  onClick={() => reinstateUser(em)}
                                  title="Reinstate this user — restores login access"
                                  className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
                                  style={{ background: '#22C55E', border: 'none', cursor: 'pointer' }}>
                                  <CheckCircle size={15} color="#fff" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => setSecurityModal({ type: 'terminate', email: em, user: u })}
                                  title="Terminate this user immediately — blocks login, cancels pending withdrawals"
                                  className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
                                  style={{ background: '#EF4444', border: 'none', cursor: 'pointer' }}>
                                  <Ban size={15} color="#fff" />
                                </button>
                              )}
                              <button onClick={() => setExpandUser(expandUser === em ? null : em)}
                                className="text-xs px-2 py-1 rounded flex items-center gap-1"
                                style={{ background: '#22223A', color: '#9090A8', border: 'none' }}>
                                {expandUser === em ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                More
                              </button>
                            </div>
                          </td>
                        </tr>
                        {expandUser === em && (
                          <tr key={em + '_detail'} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td colSpan={9} className="py-3 px-4">
                              <div className="grid gap-3 text-xs mb-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', background: '#1A1A26', borderRadius: 10, padding: '1rem' }}>
                                <div><span style={{ color: '#9090A8' }}>Phone:</span> {u.phone || '—'}</div>
                                <div><span style={{ color: '#9090A8' }}>Ref Code:</span> <code style={{ color: '#D4A017' }}>{u.refCode}</code></div>
                                <div><span style={{ color: '#9090A8' }}>Total Withdrawn:</span> {fmt(u.totalWithdrawn)}</div>
                                <div><span style={{ color: '#9090A8' }}>Ref Earnings:</span> {fmt(u.refEarnings)}</div>
                                <div><span style={{ color: '#9090A8' }}>Tasks Done Today:</span> {u.tasksDoneToday}</div>
                                <div><span style={{ color: '#9090A8' }}>Today Earnings:</span> {fmt(u.todayEarnings)}</div>
                                <div><span style={{ color: '#9090A8' }}>Week Earnings:</span> {fmt(u.weekEarnings)}</div>
                                <div><span style={{ color: '#9090A8' }}>Joined:</span> {u.todayDate || '—'}</div>
                              </div>
                              {u.isTerminated && (
                                <div className="flex items-start gap-2 rounded-xl p-3 text-xs mb-3"
                                  style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#EF4444' }}>
                                  <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                                  <span><strong>Termination reason:</strong> {u.terminationReason || '—'}</span>
                                </div>
                              )}
                              <button
                                onClick={() => { setSecurityModal({ type: 'restore', email: em, user: u }); setRestoreAmount(String(u.balance || 0)) }}
                                className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
                                style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#3B82F6' }}>
                                <RotateCcw size={12} /> Restore / Correct Balance
                              </button>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── WITHDRAWALS ── */}
        {tab === 'withdrawals' && (
          <div className="panel">
            <div className="flex items-center gap-2 mb-5">
              <Wallet size={18} color="#D4A017" />
              <p className="font-bold">Pending Withdrawal Requests</p>
            </div>
            {pendingWithdrawals.length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: '#9090A8' }}>
                No pending withdrawals — all clear!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                      {['User', 'Email', 'Amount', 'Bank', 'Acc Name', 'Date', 'Actions'].map(h => (
                        <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pendingWithdrawals.map((w, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td className="py-3 px-2 font-semibold">{w.userName}</td>
                        <td className="py-3 px-2 text-xs" style={{ color: '#9090A8' }}>{w.userEmail}</td>
                        <td className="py-3 px-2 font-bold" style={{ color: '#22C55E' }}>{fmt(w.amount)}</td>
                        <td className="py-3 px-2 text-xs">{w.bank}</td>
                        <td className="py-3 px-2 text-xs">{w.accName || '—'}</td>
                        <td className="py-3 px-2 text-xs">{w.date}</td>
                        <td className="py-3 px-2">
                          <div className="flex gap-2">
                            <button onClick={() => approveWithdrawal(w.userEmail, w.widx)}
                              className="flex items-center gap-1 text-xs px-3 py-1 rounded-lg font-semibold"
                              style={{ background: 'rgba(34,197,94,0.12)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)' }}>
                              <CheckCircle size={12} /> Approve
                            </button>
                            <button onClick={() => declineWithdrawal(w.userEmail, w.widx)}
                              className="flex items-center gap-1 text-xs px-3 py-1 rounded-lg font-semibold"
                              style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)' }}>
                              <XCircle size={12} /> Decline
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* All historical withdrawals */}
            <div className="mt-6">
              <p className="font-bold mb-4 text-sm">All Withdrawal History</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                      {['User', 'Amount', 'Bank', 'Date', 'Status'].map(h => (
                        <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {userList.flatMap(([em, u]) =>
                      (u.withdrawHistory || []).map((w, i) => ({ ...w, userName: u.name, key: em + i }))
                    ).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 50).map(w => {
                      const statusColor = { Processing: '#F59E0B', Approved: '#22C55E', Declined: '#EF4444' }
                      return (
                        <tr key={w.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td className="py-2 px-2 text-xs font-semibold">{w.userName}</td>
                          <td className="py-2 px-2 font-bold" style={{ color: '#22C55E' }}>{fmt(w.amount)}</td>
                          <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{w.bank}</td>
                          <td className="py-2 px-2 text-xs">{w.date}</td>
                          <td className="py-2 px-2">
                            <span className="rounded-lg px-2 py-1 text-xs font-semibold"
                              style={{ color: statusColor[w.status], background: (statusColor[w.status] || '#9090A8') + '22' }}>
                              {w.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── AD EVENTS ── */}
        {tab === 'events' && (
          <div className="panel">
            <div className="flex items-center gap-2 mb-5">
              <Activity size={18} color="#D4A017" />
              <p className="font-bold">Recent Ad Revenue Events</p>
            </div>
            {(stats?.recentEvents || []).length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: '#9090A8' }}>No events yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                      {['Type', 'Detail', 'Est. Revenue', 'Time'].map(h => (
                        <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(stats?.recentEvents || []).map((e, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td className="py-2 px-2">
                          <span className="flex items-center gap-1 text-xs font-semibold"
                            style={{ color: e.type === 'task' ? '#3B82F6' : '#A855F7' }}>
                            {e.type === 'task'
                              ? <><Activity size={12} /> Task</>
                              : <><Eye size={12} /> Visit</>}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>
                          {e.type === 'task' ? `${e.user} — ${e.task}` : 'Page view'}
                        </td>
                        <td className="py-2 px-2 font-bold" style={{ color: '#D4A017' }}>{fmt(e.amount)}</td>
                        <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>
                          {new Date(e.time).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── SECURITY ── */}
        {tab === 'security' && (
          <>
            <div className="rounded-xl p-4 text-sm mb-6 leading-7"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#EF4444' }}>
              <strong>If you suspect a hacker or fraudster:</strong> go to the Users tab and click the red
              <Ban size={12} className="inline mx-1" /> button to terminate them immediately — this blocks
              their login right away and cancels any withdrawal they had pending. Then come back here to
              check Recent Balance Activity for anything they touched, and use "Restore / Correct Balance"
              on any victim to put their money back.
            </div>

            <div className="panel">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity size={16} color="#D4A017" />
                  <p className="font-bold">Recent Balance Activity (all users)</p>
                </div>
                <select value={activityMinutes}
                  onChange={e => setActivityMinutes(Number(e.target.value))}
                  className="text-xs rounded-lg px-2 py-1"
                  style={{ background: '#1A1A26', border: '1px solid rgba(212,160,23,0.18)', color: '#9090A8' }}>
                  <option value={15}>Last 15 min</option>
                  <option value={60}>Last hour</option>
                  <option value={1440}>Last 24 hours</option>
                  <option value={10080}>Last 7 days</option>
                </select>
              </div>
              <p className="text-xs mb-4" style={{ color: '#9090A8' }}>
                Every balance-changing event across every user — look for sudden drops or unfamiliar
                patterns. (Connects to <code>/api/wallet/admin/activity/</code> once the backend is wired up.)
              </p>
              {(() => {
                const allTx = userList.flatMap(([em, u]) =>
                  (u.txHistory || []).map(t => ({ ...t, userEmail: em, userName: u.name }))
                )
                return allTx.length === 0 ? (
                  <p className="text-center py-6 text-sm" style={{ color: '#9090A8' }}>No activity recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                        {['User', 'Type', 'Amount', 'Note', 'Date'].map(h => (
                          <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {allTx.slice(0, 50).map((t, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td className="py-2 px-2 text-xs font-semibold">{t.userName}</td>
                            <td className="py-2 px-2 text-xs">{t.type}</td>
                            <td className="py-2 px-2 font-bold" style={{ color: t.amount >= 0 ? '#22C55E' : '#EF4444' }}>
                              {t.amount >= 0 ? '+' : ''}{fmt(t.amount)}
                            </td>
                            <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{t.note}</td>
                            <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{t.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              })()}
            </div>

            <div className="panel">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck size={16} color="#D4A017" />
                <p className="font-bold">Admin Audit Log</p>
              </div>
              <p className="text-xs mb-4" style={{ color: '#9090A8' }}>
                Permanent record of every termination, reinstatement, and balance restoration — so there's
                always a clear trail of what happened, even if an account is later compromised.
              </p>
              {getAuditLog().length === 0 ? (
                <p className="text-center py-6 text-sm" style={{ color: '#9090A8' }}>No admin actions logged yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                      {['Action', 'Target User', 'Detail', 'Time'].map(h => (
                        <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {getAuditLog().map((log, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td className="py-2 px-2">
                            <span className="text-xs px-2 py-1 rounded-lg font-semibold"
                              style={{
                                background: log.action.includes('TERMINATED') ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.12)',
                                color: log.action.includes('TERMINATED') ? '#EF4444' : '#22C55E',
                              }}>
                              {log.action.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-xs">{log.targetUser}</td>
                          <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{log.detail}</td>
                          <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{new Date(log.time).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── SECURITY MODAL: terminate / restore balance ── */}
      {securityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}
          onClick={() => { setSecurityModal(null); setReasonInput('') }}>
          <div className="rounded-2xl p-6 max-w-sm w-full" style={{ background: '#12121A', border: '1px solid rgba(212,160,23,0.18)' }}
            onClick={e => e.stopPropagation()}>

            {securityModal.type === 'terminate' && (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <Ban size={20} color="#EF4444" />
                  <p className="font-bold">Terminate {securityModal.user.name}?</p>
                </div>
                <p className="text-xs mb-4 leading-6" style={{ color: '#9090A8' }}>
                  This immediately blocks their login and cancels any pending withdrawal (refunding it
                  into their now-frozen balance). Their balance and history are kept — nothing is deleted.
                </p>
                <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>Reason (required)</label>
                <textarea value={reasonInput} onChange={e => setReasonInput(e.target.value)}
                  placeholder="e.g. Multi-accounting fraud, suspicious withdrawal pattern…"
                  className="w-full rounded-lg p-3 text-sm mb-4" rows={3}
                  style={{ background: '#1A1A26', border: '1px solid rgba(212,160,23,0.18)', color: '#F5F5F5' }} />
                <div className="flex gap-2">
                  <button onClick={() => { setSecurityModal(null); setReasonInput('') }}
                    className="flex-1 py-2 rounded-lg text-sm" style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
                    Cancel
                  </button>
                  <button
                    disabled={!reasonInput.trim()}
                    onClick={() => terminateUser(securityModal.email, reasonInput.trim())}
                    className="flex-1 py-2 rounded-lg text-sm font-bold disabled:opacity-40"
                    style={{ background: '#EF4444', color: '#fff', border: 'none' }}>
                    Terminate Now
                  </button>
                </div>
              </>
            )}

            {securityModal.type === 'restore' && (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <RotateCcw size={20} color="#3B82F6" />
                  <p className="font-bold">Restore Balance — {securityModal.user.name}</p>
                </div>
                <p className="text-xs mb-4 leading-6" style={{ color: '#9090A8' }}>
                  Current balance: <strong style={{ color: '#22C55E' }}>{fmt(securityModal.user.balance)}</strong>.
                  Set the correct amount below (e.g. what it was before a hacker drained it).
                </p>
                <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>Correct Balance (₦)</label>
                <input type="number" value={restoreAmount} onChange={e => setRestoreAmount(e.target.value)}
                  className="w-full mb-3" placeholder="e.g. 5000" />
                <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>Reason (required)</label>
                <textarea value={reasonInput} onChange={e => setReasonInput(e.target.value)}
                  placeholder="e.g. Hacker drained this account on [date], restoring to pre-attack balance"
                  className="w-full rounded-lg p-3 text-sm mb-4" rows={3}
                  style={{ background: '#1A1A26', border: '1px solid rgba(212,160,23,0.18)', color: '#F5F5F5' }} />
                <div className="flex gap-2">
                  <button onClick={() => { setSecurityModal(null); setReasonInput(''); setRestoreAmount('') }}
                    className="flex-1 py-2 rounded-lg text-sm" style={{ border: '1px solid rgba(212,160,23,0.18)' }}>
                    Cancel
                  </button>
                  <button
                    disabled={!reasonInput.trim() || restoreAmount === ''}
                    onClick={() => restoreUserBalance(securityModal.email, parseFloat(restoreAmount), reasonInput.trim())}
                    className="flex-1 py-2 rounded-lg text-sm font-bold disabled:opacity-40"
                    style={{ background: '#3B82F6', color: '#fff', border: 'none' }}>
                    Restore Balance
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
