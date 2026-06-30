'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { VIP_PLANS, FREE_USER_MAX_WITHDRAW } from '@/lib/constants'
import { isWithdrawWindowOpen, fmt } from '@/lib/storage'
import { Banknote, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

export default function Withdraw() {
  const { user, updateUser, showToast } = useAuth()
  const vip    = VIP_PLANS[user.vipLevel]
  const isOpen = isWithdrawWindowOpen()
  const [form, setForm] = useState({ accName: '', bankName: '', accNumber: '', amount: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = () => {
    const amt = parseFloat(form.amount)
    if (!form.accName || !form.bankName || !form.accNumber || !amt) {
      showToast('Please fill all fields', 'error'); return
    }
    if (amt < vip.minWithdraw) {
      showToast(`Minimum withdrawal for ${vip.label} is ${fmt(vip.minWithdraw)}`, 'error'); return
    }
    if (user.vipLevel === 0 && (user.totalWithdrawn || 0) >= FREE_USER_MAX_WITHDRAW) {
      showToast('Free users can only withdraw up to ₦1,000. Please upgrade.', 'error'); return
    }
    if (amt > user.balance) {
      if ((user.vipInvestedAmount || 0) > 0 && amt <= (user.vipInvestedAmount || 0)) {
        // They're trying to withdraw an amount that matches/fits within
        // their VIP investment display figure -- give a clear explanation
        // instead of a generic error, since this is the #1 support question.
        showToast(
          `Insufficient balance. Your ${fmt(user.vipInvestedAmount)} VIP investment unlocks task rewards but isn't itself withdrawable — only earnings from tasks and referrals can be withdrawn.`,
          'error'
        )
      } else {
        showToast('Insufficient balance', 'error')
      }
      return
    }

    const entry = {
      date: new Date().toLocaleDateString(), amount: amt,
      bank: `${form.bankName} ${form.accNumber}`, accName: form.accName, status: 'Processing'
    }
    updateUser({
      balance: user.balance - amt,
      withdrawHistory: [entry, ...(user.withdrawHistory || [])],
      txHistory: [{ date: new Date().toLocaleDateString(), type: 'Withdrawal Request', amount: -amt, note: `To ${form.bankName}` }, ...(user.txHistory || [])],
    })
    setForm({ accName: '', bankName: '', accNumber: '', amount: '' })
    showToast('Withdrawal submitted! Manager will review shortly.', 'info')
  }

  const STATUS_STYLE = {
    Processing: { color: '#3B82F6', icon: Clock },
    Approved:   { color: '#22C55E', icon: CheckCircle },
    Declined:   { color: '#EF4444', icon: XCircle },
  }

  return (
    <div className="fadeInUp">
      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <Banknote size={18} color="#D4A017" />
          <p className="font-bold">Request Withdrawal</p>
        </div>

        {/* Window badge */}
        <div className="flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold mb-4 w-fit"
          style={{
            background: isOpen ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
            border: `1px solid ${isOpen ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.3)'}`,
            color: isOpen ? '#22C55E' : '#EF4444',
          }}>
          {isOpen
            ? <><CheckCircle size={12} /> Withdrawal window OPEN (2AM–10AM)</>
            : <><XCircle size={12} /> Window CLOSED — Opens next Friday 2AM</>}
        </div>

        <div className="flex items-start gap-2 rounded-xl p-4 text-sm mb-5 leading-7"
          style={{ background: 'rgba(212,160,23,0.08)', border: '1px solid rgba(212,160,23,0.2)', color: '#F5C842' }}>
          <AlertCircle size={15} className="mt-1 flex-shrink-0" />
          <span>
            Your minimum withdrawal: <strong>{vip.minWithdraw > 0 ? fmt(vip.minWithdraw) : 'No minimum'}</strong> ({vip.label})<br/>
            Withdrawable balance: <strong>{fmt(user.balance)}</strong>
            {(user.vipInvestedAmount || 0) > 0 && (
              <>
                <br/>
                <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                  Your {fmt(user.vipInvestedAmount)} VIP investment unlocked this plan's task rewards but
                  is not itself withdrawable — only task and referral earnings count toward your balance.
                </span>
              </>
            )}
          </span>
        </div>

        {[
          { label: 'Account Name',   key: 'accName',   placeholder: 'Full name on account' },
          { label: 'Bank Name',      key: 'bankName',  placeholder: 'e.g. GTBank, Opay, Access' },
          { label: 'Account Number', key: 'accNumber', placeholder: '10-digit account number' },
          { label: 'Amount (₦)',     key: 'amount',    placeholder: vip.minWithdraw > 0 ? `Min: ${fmt(vip.minWithdraw)}` : 'Any amount', type: 'number' },
        ].map(f => (
          <div key={f.key} className="mb-4">
            <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>{f.label}</label>
            <input type={f.type || 'text'} value={form[f.key]}
              onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
          </div>
        ))}
        <button onClick={submit} className="btn-gold w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 mt-1">
          <Banknote size={16} /> Request Withdrawal
        </button>
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={16} color="#D4A017" />
          <p className="font-bold">Withdrawal History</p>
        </div>
        {(user.withdrawHistory || []).length === 0 ? (
          <p className="text-center py-6 text-sm" style={{ color: '#9090A8' }}>No withdrawals yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                {['Date', 'Amount', 'Bank', 'Status'].map(h => (
                  <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {(user.withdrawHistory || []).map((w, i) => {
                  const s = STATUS_STYLE[w.status] || { color: '#9090A8', icon: Clock }
                  const Icon = s.icon
                  return (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="py-2 px-2 text-xs">{w.date}</td>
                      <td className="py-2 px-2 font-bold" style={{ color: '#22C55E' }}>{fmt(w.amount)}</td>
                      <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{w.bank}</td>
                      <td className="py-2 px-2">
                        <span className="rounded-lg px-2 py-1 text-xs font-semibold flex items-center gap-1 w-fit"
                          style={{ color: s.color, background: s.color + '22' }}>
                          <Icon size={11} /> {w.status}
                        </span>
                      </td>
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
