'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { VIP_PLANS, PAYSTACK_PUBLIC_KEY } from '@/lib/constants'
import { fmt } from '@/lib/storage'
import { CreditCard, Lock, CheckCircle, Gem } from 'lucide-react'

export default function Deposit() {
  const { user, updateUser, showToast } = useAuth()
  const [selected, setSelected] = useState(null)

  const select = (i) => { if (i === 0) { setSelected(null); return }; setSelected(i) }

  const loadPaystack = () => new Promise((resolve) => {
    if (window.PaystackPop) return resolve()
    const s = document.createElement('script')
    s.src = 'https://js.paystack.co/v1/inline.js'
    s.onload = resolve
    document.head.appendChild(s)
  })

  const payNow = async () => {
    if (selected === null) return
    const plan = VIP_PLANS[selected]
    await loadPaystack()
    const txRef = 'SOL-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase()

    const handler = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: user.email,
      amount: plan.price * 100, // Paystack expects amount in kobo (₦1 = 100 kobo)
      currency: 'NGN',
      ref: txRef,
      metadata: {
        custom_fields: [
          { display_name: 'Name', variable_name: 'name', value: user.name },
          { display_name: 'Phone', variable_name: 'phone', value: user.phone },
          { display_name: 'Plan', variable_name: 'plan', value: plan.name },
        ],
      },
      callback: (response) => {
        // NOTE: response.status === 'success' here only means the popup
        // completed -- this still needs server-side verification against
        // Paystack's /transaction/verify/:reference endpoint before truly
        // trusting it (see backend wallet/views.py DepositVerifyView).
        if (response.status === 'success') {
          const ref = response.reference || txRef
          updateUser({
            vipLevel: selected,
            // Display-only running total of what they've paid for VIP
            // upgrades. Deliberately NOT added to `balance` -- withdrawals
            // only ever check `balance`, so this amount can never be
            // cashed out. It just confirms the payment registered.
            vipInvestedAmount: (user.vipInvestedAmount || 0) + plan.price,
            txHistory: [{ date: new Date().toLocaleDateString(), type: `Deposit — ${plan.name}`, amount: plan.price, note: `Paystack Ref: ${ref}` }, ...(user.txHistory || [])],
            depositHistory: [{ date: new Date().toLocaleDateString(), plan: plan.name, amount: plan.price, status: 'Confirmed', ref }, ...(user.depositHistory || [])],
          })
          showToast(`Payment confirmed! You are now ${plan.name}!`, 'success')
          setSelected(null)
        } else {
          showToast('Payment was not completed. Try again.', 'error')
        }
      },
      onClose: () => showToast('Payment window closed.', 'info'),
    })
    handler.openIframe()
  }

  return (
    <div className="fadeInUp">
      <div className="panel">
        <div className="flex items-center gap-2 mb-3">
          <CreditCard size={18} color="#D4A017" />
          <p className="font-bold">Choose a VIP Plan to Activate</p>
        </div>
        <div className="flex items-start gap-2 rounded-xl p-4 text-sm mb-5 leading-7"
          style={{ background: 'rgba(212,160,23,0.08)', border: '1px solid rgba(212,160,23,0.2)', color: '#F5C842' }}>
          <Lock size={14} className="mt-1 flex-shrink-0" />
          <span><strong>Secure payment via Paystack.</strong> Card details handled directly by Paystack — we never see them. Your VIP plan activates automatically after payment.</span>
        </div>

        <div className="grid gap-3 mb-5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
          {VIP_PLANS.map((p, i) => (
            <div key={p.name} onClick={() => select(i)}
              className="rounded-2xl p-4 text-center cursor-pointer transition-all"
              style={{
                background: selected === i ? 'rgba(212,160,23,0.07)' : '#1A1A26',
                border: selected === i ? '2px solid #D4A017' : '1px solid rgba(212,160,23,0.18)',
              }}>
              <Gem size={24} color="#D4A017" strokeWidth={1.5} className="mx-auto mb-1" />
              <p className="font-bold text-sm" style={{ fontFamily: 'Syne,sans-serif' }}>{p.name}</p>
              <p className="text-lg font-extrabold" style={{ color: '#D4A017' }}>{p.price === 0 ? 'Free' : fmt(p.price)}</p>
              <p className="text-xs font-semibold" style={{ color: '#22C55E' }}>{fmt(p.taskReward)}/task</p>
            </div>
          ))}
        </div>

        {selected !== null ? (
          <>
            <div className="rounded-xl p-4 mb-4" style={{ background: '#1A1A26', border: '1px solid rgba(212,160,23,0.18)' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#9090A8' }}>PAYMENT SUMMARY</p>
              <div className="flex justify-between text-sm mb-2"><span style={{ color: '#9090A8' }}>Plan</span><span className="font-semibold">{VIP_PLANS[selected].name}</span></div>
              <div className="flex justify-between text-sm mb-2"><span style={{ color: '#9090A8' }}>Amount</span><span className="font-bold" style={{ color: '#D4A017' }}>{fmt(VIP_PLANS[selected].price)}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: '#9090A8' }}>Task Reward After</span><span className="font-semibold" style={{ color: '#22C55E' }}>{fmt(VIP_PLANS[selected].taskReward)}/task</span></div>
            </div>
            <button onClick={payNow} className="btn-gold w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2">
              <Lock size={15} /> Pay Now with Paystack
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 rounded-xl p-4 text-sm"
            style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,.3)', color: '#22C55E' }}>
            <CheckCircle size={15} /> Select a VIP plan above to upgrade.
          </div>
        )}
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard size={16} color="#D4A017" />
          <p className="font-bold">Deposit History</p>
        </div>
        {(user.depositHistory || []).length === 0 ? (
          <p className="text-center py-6 text-sm" style={{ color: '#9090A8' }}>No deposits yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr style={{ color: '#9090A8', borderBottom: '1px solid rgba(212,160,23,0.18)' }}>
                {['Date','Plan','Amount','Status','Ref'].map(h => <th key={h} className="text-left py-2 px-2 text-xs font-semibold">{h}</th>)}
              </tr></thead>
              <tbody>
                {(user.depositHistory || []).map((d, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td className="py-2 px-2 text-xs">{d.date}</td>
                    <td className="py-2 px-2 text-xs font-semibold">{d.plan}</td>
                    <td className="py-2 px-2 font-bold" style={{ color: '#22C55E' }}>{fmt(d.amount)}</td>
                    <td className="py-2 px-2"><span className="rounded-lg px-2 py-1 text-xs font-semibold" style={{ color: '#22C55E', background: '#22C55E22' }}>{d.status}</span></td>
                    <td className="py-2 px-2 text-xs" style={{ color: '#9090A8' }}>{d.ref}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
