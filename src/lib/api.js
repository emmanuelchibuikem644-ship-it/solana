/**
 * Thin fetch wrapper for the Django backend.
 * Set NEXT_PUBLIC_API_URL in .env.local, e.g.:
 *   NEXT_PUBLIC_API_URL=http://localhost:8000/api
 *
 * This file is the single place that knows how to talk to Django --
 * every component should import from here rather than calling fetch()
 * directly, so auth headers and error handling stay consistent.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

function getStoredTokens() {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(sessionStorage.getItem('solana_tokens') || '{}')
  } catch {
    return {}
  }
}

export function storeTokens(tokens) {
  if (typeof window === 'undefined') return
  sessionStorage.setItem('solana_tokens', JSON.stringify(tokens))
}

export function clearTokens() {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem('solana_tokens')
}

export async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }

  if (auth) {
    const { access } = getStoredTokens()
    if (access) headers['Authorization'] = `Bearer ${access}`
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    // some endpoints (rare) may return no body
  }

  if (!res.ok) {
    const message = data?.detail || data?.[Object.keys(data || {})[0]]?.[0] || 'Request failed'
    const err = new Error(message)
    err.status = res.status
    err.data = data
    throw err
  }

  return data
}

// ── Auth ────────────────────────────────────────────────────────────────
export const authApi = {
  register: (payload) => apiFetch('/auth/register/', { method: 'POST', body: payload, auth: false }),
  login: (payload) => apiFetch('/auth/login/', { method: 'POST', body: payload, auth: false }),
  me: () => apiFetch('/auth/me/'),
  referrals: () => apiFetch('/auth/referrals/'),
}

// ── Wallet ──────────────────────────────────────────────────────────────
export const walletApi = {
  plans: () => apiFetch('/wallet/plans/', { auth: false }),
  transactions: () => apiFetch('/wallet/transactions/'),
  depositInit: (vip_level) => apiFetch('/wallet/deposit/init/', { method: 'POST', body: { vip_level } }),
  depositVerify: (tx_ref, flw_transaction_id) =>
    apiFetch('/wallet/deposit/verify/', { method: 'POST', body: { tx_ref, flw_transaction_id } }),
  deposits: () => apiFetch('/wallet/deposits/'),
  withdrawals: () => apiFetch('/wallet/withdrawals/'),
  requestWithdrawal: (payload) => apiFetch('/wallet/withdrawals/', { method: 'POST', body: payload }),
  withdrawalWindow: () => apiFetch('/wallet/withdrawals/window/'),
}

// ── Ads / Tasks ───────────────────────────────────────────────────────────
export const adsApi = {
  tasks: () => apiFetch('/ads/tasks/', { auth: false }),
  completeTask: (task_id) => apiFetch('/ads/tasks/complete/', { method: 'POST', body: { task_id } }),
  recordVisit: () => apiFetch('/ads/visit/', { method: 'POST', auth: false }),
}

// ── Admin ───────────────────────────────────────────────────────────────
export const adminApi = {
  // Users & fraud control
  listUsers: () => apiFetch('/auth/admin/users/'),
  flagUser: (id, reason) => apiFetch(`/auth/admin/users/${id}/flag/`, { method: 'POST', body: { reason } }),
  terminateUser: (id, reason) => apiFetch(`/auth/admin/users/${id}/terminate/`, { method: 'POST', body: { reason } }),
  reinstateUser: (id) => apiFetch(`/auth/admin/users/${id}/reinstate/`, { method: 'POST' }),
  revokeSessions: (id, reason) => apiFetch(`/auth/admin/users/${id}/revoke-sessions/`, { method: 'POST', body: { reason } }),
  auditLog: () => apiFetch('/auth/admin/audit-log/'),

  // Withdrawals
  listWithdrawals: () => apiFetch('/wallet/admin/withdrawals/'),
  withdrawalAction: (id, action, admin_note) =>
    apiFetch(`/wallet/admin/withdrawals/${id}/action/`, { method: 'POST', body: { action, admin_note } }),

  // Revenue
  revenueDashboard: () => apiFetch('/wallet/admin/revenue/'),
  revenueWithdraw: (amount, note) => apiFetch('/wallet/admin/revenue/withdraw/', { method: 'POST', body: { amount, note } }),

  // Security / incident response
  recentActivity: (minutes = 60) => apiFetch(`/wallet/admin/activity/?minutes=${minutes}`),
  userTransactions: (id) => apiFetch(`/wallet/admin/users/${id}/transactions/`),
  restoreBalance: (id, payload) => apiFetch(`/wallet/admin/users/${id}/restore-balance/`, { method: 'POST', body: payload }),

  // Ad stats
  adStats: () => apiFetch('/ads/admin/stats/'),
}
