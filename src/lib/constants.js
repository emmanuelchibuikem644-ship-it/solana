// All secret/configurable values come from .env.local
// See .env.local.example for how to set them up

export const VIP_PLANS = [
  { name: 'Free User',   price: 0,        taskReward: 150,  minWithdraw: 1000,   label: 'Free',  tasksPerDay: 4 },
  { name: 'VIP 1',       price: 25000,    taskReward: 250,  minWithdraw: 20000,  label: 'VIP 1', tasksPerDay: 4 },
  { name: 'VIP 2',       price: 100000,   taskReward: 500,  minWithdraw: 40000,  label: 'VIP 2', tasksPerDay: 4 },
  { name: 'VIP 3',       price: 300000,   taskReward: 800,  minWithdraw: 60000,  label: 'VIP 3', tasksPerDay: 4 },
  { name: 'VIP 4',       price: 700000,   taskReward: 1500, minWithdraw: 100000, label: 'VIP 4', tasksPerDay: 4 },
  { name: 'VIP 5 Elite', price: 3000000,  taskReward: 5000, minWithdraw: 200000, label: 'VIP 5', tasksPerDay: 4 },
]

export const DAILY_TASKS = [
  { id: 'video1', type: 'video', title: 'Watch Ad Video #1',         desc: 'Watch a 30-second advertisement',       duration: 30 },
  { id: 'video2', type: 'video', title: 'Watch Ad Video #2',         desc: 'Watch a 30-second advertisement',       duration: 30 },
  { id: 'music1', type: 'music', title: 'Listen to Sponsored Music', desc: 'Listen to a 30-second sponsored track', duration: 30 },
  { id: 'video3', type: 'video', title: 'Watch Ad Video #3',         desc: 'Watch a 30-second advertisement',       duration: 30 },
]

export const REFERRAL_BONUS         = Number(process.env.NEXT_PUBLIC_REFERRAL_BONUS)      || 859
export const FREE_USER_MAX_WITHDRAW = 1000

// Ad Revenue: what YOU (platform owner) earn per action
export const AD_REVENUE_PER_TASK  = Number(process.env.NEXT_PUBLIC_AD_REVENUE_PER_TASK)  || 10
export const AD_REVENUE_PER_VISIT = Number(process.env.NEXT_PUBLIC_AD_REVENUE_PER_VISIT) || 5

// Flutterwave — loaded from .env.local
export const FLUTTERWAVE_PUBLIC_KEY = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY || ''

// Ad networks — loaded from .env.local
export const ADSENSE_PUBLISHER_ID   = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID   || ''
export const ADSENSE_SLOT_LANDING   = process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING   || ''
export const ADSENSE_SLOT_TASKS     = process.env.NEXT_PUBLIC_ADSENSE_SLOT_TASKS     || ''
export const ADSENSE_SLOT_DASHBOARD = process.env.NEXT_PUBLIC_ADSENSE_SLOT_DASHBOARD || ''
export const ADSTERRA_KEY           = process.env.NEXT_PUBLIC_ADSTERRA_KEY           || ''
export const MONETAG_ZONE_ID        = process.env.NEXT_PUBLIC_MONETAG_ZONE_ID        || ''

// Admin — loaded from .env.local
export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@solana.ng'
export const ADMIN_PASS  = process.env.NEXT_PUBLIC_ADMIN_PASS  || 'admin2025'
