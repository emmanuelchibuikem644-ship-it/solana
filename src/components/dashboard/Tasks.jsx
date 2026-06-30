'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { VIP_PLANS, DAILY_TASKS } from '@/lib/constants'
import { fmt } from '@/lib/storage'
import TaskModal from '@/components/TaskModal'
import AdBanner from '@/components/AdBanner'
import { CheckCircle2, Music2, PlayCircle } from 'lucide-react'

export default function Tasks() {
  const { user, updateUser } = useAuth()
  const [activeTask, setActiveTask] = useState(null)
  const vip = VIP_PLANS[user.vipLevel]
  const done = user.tasksDoneToday

  const handleComplete = (task) => {
    const reward = vip.taskReward
    const taskTitle = task?.title || 'Task'
    updateUser({
      balance: user.balance + reward,
      tasksDoneToday: done + 1,
      todayEarnings: (user.todayEarnings || 0) + reward,
      weekEarnings: (user.weekEarnings || 0) + reward,
      txHistory: [
        { date: new Date().toLocaleDateString(), type: 'Task Reward', amount: reward, note: taskTitle },
        ...(user.txHistory || []),
      ],
    })
    return reward
  }

  return (
    <div className="fadeInUp">
      <div className="panel">
        <div className="flex justify-between items-center mb-4">
          <p className="font-bold">Daily Tasks</p>
          <span className="text-xs" style={{ color: '#9090A8' }}>{4 - done} remaining today</span>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2 items-center mb-4">
          {[0,1,2,3].map(i => (
            <div key={i} className={`task-dot${i < done ? ' filled' : ''}`} />
          ))}
          <span className="text-xs ml-2" style={{ color: '#9090A8' }}>Resets at midnight</span>
        </div>

        {done >= 4 ? (
          <div className="text-center py-10">
            <CheckCircle2 size={48} className="mx-auto mb-3" style={{ color: '#22C55E' }} />
            <p className="font-semibold mb-1">All tasks complete for today!</p>
            <p className="text-xs" style={{ color: '#9090A8' }}>Come back tomorrow to earn more.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {DAILY_TASKS.map((t, i) => {
              const isDone = i < done
              const Icon = t.type === 'music' ? Music2 : PlayCircle
              const iconBg = t.type === 'music' ? 'rgba(168,85,247,0.15)' : 'rgba(59,130,246,0.15)'
              const iconColor = t.type === 'music' ? '#A855F7' : '#3B82F6'
              return (
                <div key={t.id} className="flex items-center gap-3 rounded-xl p-3"
                  style={{ background: '#1A1A26', border: '1px solid rgba(212,160,23,0.12)', opacity: isDone ? 0.5 : 1 }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: iconBg }}>
                    <Icon size={20} color={iconColor} strokeWidth={1.8} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{t.title}</p>
                    <p className="text-xs" style={{ color: '#9090A8' }}>{t.desc}</p>
                  </div>
                  <p className="font-bold text-sm flex-shrink-0" style={{ color: '#D4A017' }}>{fmt(vip.taskReward)}</p>
                  {isDone ? (
                    <span className="text-xs px-3 py-1 rounded-lg font-semibold flex items-center gap-1" style={{ background: '#22223A', color: '#9090A8' }}>
                      <CheckCircle2 size={12} /> Done
                    </span>
                  ) : (
                    <button onClick={() => setActiveTask(t)}
                      className="btn-gold px-3 py-1 rounded-lg text-xs flex-shrink-0">
                      Start
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <TaskModal task={activeTask} onClose={() => setActiveTask(null)} onComplete={handleComplete} />

      <div className="mt-4">
        <AdBanner slot="tasks-page" />
      </div>
    </div>
  )
}
