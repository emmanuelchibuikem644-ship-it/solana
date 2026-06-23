'use client'
import { useState } from 'react'
import Modal from './Modal'
import FormField from './FormField'
import { useAuth } from '@/context/AuthContext'

export function LoginModal({ open, onClose, onSwitch, onSuccess }) {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [pass, setPass]   = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    if (!email || !pass) { setError('Please enter email and password'); return }
    if (!login(email, pass)) { setError('Invalid email or password'); return }
    setError(''); onSuccess()
  }

  return (
    <Modal open={open} onClose={onClose} title="Welcome Back">
      <FormField label="Email Address">
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" />
      </FormField>
      <FormField label="Password" error={error}>
        <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Your password" />
      </FormField>
      <button onClick={submit} className="btn-gold w-full py-3 rounded-xl text-sm">Login to Dashboard</button>
      <p className="text-center text-xs mt-4" style={{ color: '#9090A8' }}>
        No account yet?{' '}
        <span className="cursor-pointer font-semibold" style={{ color: '#D4A017' }} onClick={onSwitch}>Register free</span>
      </p>
    </Modal>
  )
}

export function RegisterModal({ open, onClose, onSwitch, onSuccess }) {
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '', pass: '', refCode: '' })
  const [error, setError] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = () => {
    const { name, email, phone, pass } = form
    if (!name || !email || !phone || !pass) { setError('Please fill all required fields'); return }
    setError('')
    if (!register({ name, email, phone, pass, referralCode: form.refCode })) return
    onSuccess()
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Your Account">
      <FormField label="Full Name"><input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" /></FormField>
      <FormField label="Email Address"><input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="your@email.com" /></FormField>
      <FormField label="Phone Number"><input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="08012345678" /></FormField>
      <FormField label="Password" error={error}><input type="password" value={form.pass} onChange={e => set('pass', e.target.value)} placeholder="Create password" /></FormField>
      <FormField label="Referral Code (Optional)"><input value={form.refCode} onChange={e => set('refCode', e.target.value)} placeholder="Enter referral code" /></FormField>
      <button onClick={submit} className="btn-gold w-full py-3 rounded-xl text-sm">Create Account — Free</button>
      <p className="text-center text-xs mt-4" style={{ color: '#9090A8' }}>
        Already have an account?{' '}
        <span className="cursor-pointer font-semibold" style={{ color: '#D4A017' }} onClick={onSwitch}>Login here</span>
      </p>
    </Modal>
  )
}
