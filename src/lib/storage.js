import { REFERRAL_BONUS, AD_REVENUE_PER_VISIT } from './constants'

export function getUsers() {
  if (typeof window === 'undefined') return {}
  return JSON.parse(localStorage.getItem('solana_users') || '{}')
}
export function saveUsers(users) { localStorage.setItem('solana_users', JSON.stringify(users)) }
export function getUser(email) { return getUsers()[email] || null }
export function saveUser(email, user) { const u = getUsers(); u[email] = user; saveUsers(u) }

export function getAdStats() {
  if (typeof window === 'undefined') return { totalTaskRevenue: 0, totalVisitRevenue: 0, totalVisits: 0, totalTasksWatched: 0, dailyRevenue: [], recentEvents: [] }
  return JSON.parse(localStorage.getItem('solana_ad_stats') || JSON.stringify({ totalTaskRevenue: 0, totalVisitRevenue: 0, totalVisits: 0, totalTasksWatched: 0, dailyRevenue: [], recentEvents: [] }))
}
export function saveAdStats(stats) { localStorage.setItem('solana_ad_stats', JSON.stringify(stats)) }

export function recordVisit() {
  const stats = getAdStats()
  stats.totalVisits = (stats.totalVisits || 0) + 1
  stats.totalVisitRevenue = (stats.totalVisitRevenue || 0) + AD_REVENUE_PER_VISIT
  stats.recentEvents = [{ type: 'visit', amount: AD_REVENUE_PER_VISIT, time: new Date().toISOString() }, ...(stats.recentEvents || [])].slice(0, 50)
  const today = new Date().toLocaleDateString()
  const dayEntry = (stats.dailyRevenue || []).find(d => d.date === today)
  if (dayEntry) { dayEntry.visit = (dayEntry.visit || 0) + AD_REVENUE_PER_VISIT; dayEntry.total = (dayEntry.total || 0) + AD_REVENUE_PER_VISIT }
  else stats.dailyRevenue = [{ date: today, visit: AD_REVENUE_PER_VISIT, task: 0, total: AD_REVENUE_PER_VISIT }, ...(stats.dailyRevenue || [])].slice(0, 30)
  saveAdStats(stats)
}

export function recordTaskAdRevenue(userName, taskTitle, amount) {
  const stats = getAdStats()
  stats.totalTasksWatched = (stats.totalTasksWatched || 0) + 1
  stats.totalTaskRevenue = (stats.totalTaskRevenue || 0) + amount
  stats.recentEvents = [{ type: 'task', user: userName, task: taskTitle, amount, time: new Date().toISOString() }, ...(stats.recentEvents || [])].slice(0, 50)
  const today = new Date().toLocaleDateString()
  const dayEntry = (stats.dailyRevenue || []).find(d => d.date === today)
  if (dayEntry) { dayEntry.task = (dayEntry.task || 0) + amount; dayEntry.total = (dayEntry.total || 0) + amount }
  else stats.dailyRevenue = [{ date: today, visit: 0, task: amount, total: amount }, ...(stats.dailyRevenue || [])].slice(0, 30)
  saveAdStats(stats)
}

export function createUser({ name, email, phone, pass, referralCode }) {
  const users = getUsers()
  if (users[email]) return { error: 'Email already registered' }
  const newUser = {
    name, email, phone, pass,
    vipLevel: 0, balance: 0, vipInvestedAmount: 0, tasksDoneToday: 0,
    todayDate: new Date().toDateString(),
    totalWithdrawn: 0, todayEarnings: 0, weekEarnings: 0,
    referrals: [], refEarnings: 0,
    txHistory: [], withdrawHistory: [], depositHistory: [],
    refCode: 'SOL' + Math.random().toString(36).substr(2, 6).toUpperCase(),
  }
  if (referralCode) {
    for (const uid in users) {
      const u = users[uid]
      if (u.refCode && u.refCode.toUpperCase() === referralCode.toUpperCase() && uid !== email) {
        u.balance += REFERRAL_BONUS; u.refEarnings = (u.refEarnings || 0) + REFERRAL_BONUS
        u.referrals = u.referrals || []
        u.referrals.push({ name, date: new Date().toLocaleDateString(), bonus: REFERRAL_BONUS })
        u.txHistory.unshift({ date: new Date().toLocaleDateString(), type: 'Referral Bonus', amount: REFERRAL_BONUS, note: 'New member: ' + name })
        break
      }
    }
  }
  users[email] = newUser; saveUsers(users)
  return { user: newUser }
}

export function resetDailyIfNeeded(user) {
  const today = new Date().toDateString()
  if (user.todayDate !== today) { user.tasksDoneToday = 0; user.todayDate = today; user.todayEarnings = 0 }
  return user
}

export function isWithdrawWindowOpen() {
  const n = new Date(); return n.getDay() === 5 && n.getHours() >= 2 && n.getHours() < 10
}

export function fmt(n) { return '₦' + Number(n || 0).toLocaleString() }
