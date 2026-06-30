// All secret/configurable values come from .env.local
// See .env.local.example for how to set them up

// VIP_PLANS must always match backend/wallet/constants.py exactly --
// the backend is the source of truth that actually pays out rewards;
// these frontend values are only for display until the API is wired up.
//
// IMPORTANT FINANCIAL SAFEGUARD: a user's VIP deposit is NEVER withdrawable.
// Paying for a VIP plan only unlocks a higher task_reward rate -- it does
// NOT add to their withdrawable balance. Only money earned from completing
// tasks (and referral bonuses) can ever be withdrawn. See Deposit.jsx /
// Withdraw.jsx -- balance is only ever incremented by task/referral
// earnings, never by a deposit confirmation.
//
// minWithdraw is intentionally 0 for every paid VIP tier (VIP1-VIP10) --
// only the Free tier has a minimum (N1,000). Paid VIPs can withdraw any
// amount they've actually earned, no matter how small.
export const VIP_PLANS = [
  { name: 'Free User',    price: 0,       taskReward: 100,   minWithdraw: 1000, label: 'Free',  tasksPerDay: 4 },
  { name: 'VIP 1',        price: 10000,   taskReward: 150,   minWithdraw: 0,    label: 'VIP 1', tasksPerDay: 4 },
  { name: 'VIP 2',        price: 25000,   taskReward: 250,   minWithdraw: 0,    label: 'VIP 2', tasksPerDay: 4 },
  { name: 'VIP 3',        price: 50000,   taskReward: 300,   minWithdraw: 0,    label: 'VIP 3', tasksPerDay: 4 },
  { name: 'VIP 4',        price: 100000,  taskReward: 850,   minWithdraw: 0,    label: 'VIP 4', tasksPerDay: 4 },
  { name: 'VIP 5',        price: 200000,  taskReward: 1650,  minWithdraw: 0,    label: 'VIP 5', tasksPerDay: 4 },
  { name: 'VIP 6',        price: 400000,  taskReward: 3350,  minWithdraw: 0,    label: 'VIP 6', tasksPerDay: 4 },
  { name: 'VIP 7',        price: 700000,  taskReward: 5300,  minWithdraw: 0,    label: 'VIP 7', tasksPerDay: 4 },
  { name: 'VIP 8',        price: 1200000, taskReward: 8350,  minWithdraw: 0,    label: 'VIP 8', tasksPerDay: 4 },
  { name: 'VIP 9',        price: 2000000, taskReward: 12500, minWithdraw: 0,    label: 'VIP 9', tasksPerDay: 4 },
  { name: 'VIP 10 Elite', price: 3500000, taskReward: 19450, minWithdraw: 0,    label: 'VIP 10', tasksPerDay: 4 },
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

// Paystack — loaded from .env.local
// Paystack -- loaded from .env.local. Only the PUBLIC key ever lives in
// the frontend; the SECRET key stays on the Django backend only, used to
// independently verify each payment server-side before crediting VIP.
export const PAYSTACK_PUBLIC_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || ''

// Ad networks — loaded from .env.local
export const ADSENSE_PUBLISHER_ID   = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID   || ''
export const ADSENSE_SLOT_LANDING   = process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING   || ''
export const ADSENSE_SLOT_TASKS     = process.env.NEXT_PUBLIC_ADSENSE_SLOT_TASKS     || ''
export const ADSENSE_SLOT_DASHBOARD = process.env.NEXT_PUBLIC_ADSENSE_SLOT_DASHBOARD || ''
export const ADSTERRA_KEY           = process.env.NEXT_PUBLIC_ADSTERRA_KEY           || ''
// Separate key for Adsterra's Video ad unit -- used specifically in the
// "Watch Ad Video" task, distinct from the banner key used on landing/
// dashboard/tasks-list pages. Get this from a second ad unit in your
// Adsterra dashboard (Website > Ad Unit > Video).
export const ADSTERRA_VIDEO_KEY     = process.env.NEXT_PUBLIC_ADSTERRA_VIDEO_KEY     || ''
export const MONETAG_ZONE_ID        = process.env.NEXT_PUBLIC_MONETAG_ZONE_ID        || ''

// Admin — loaded from .env.local
export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@solana.ng'
export const ADMIN_PASS  = process.env.NEXT_PUBLIC_ADMIN_PASS  || 'admin2025'
