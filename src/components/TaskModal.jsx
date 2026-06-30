'use client'
import { useState, useRef, useEffect } from 'react'
import Modal from './Modal'
import AdBanner from './AdBanner'
import { useAuth } from '@/context/AuthContext'
import { recordTaskAdRevenue } from '@/lib/storage'
import { AD_REVENUE_PER_TASK } from '@/lib/constants'
import { fmt } from '@/lib/storage'
import { Play, Music2, Tv, CheckCircle, Loader } from 'lucide-react'

export default function TaskModal({ task, onClose, onComplete }) {
  const { user, showToast } = useAuth()
  const [phase, setPhase]     = useState('ready')
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef(null)
  const duration = task?.duration || 30

  useEffect(() => { return () => clearInterval(timerRef.current) }, [])

  const start = () => {
    setPhase('running')
    timerRef.current = setInterval(() => {
      setElapsed(e => {
        if (e + 1 >= duration) {
          clearInterval(timerRef.current)
          setPhase('done')
          return duration
        }
        return e + 1
      })
    }, 1000)
  }

  const claim = () => {
    if (!task) return  // guard: modal is closing/closed, nothing to claim
    const vipReward = onComplete(task)
    recordTaskAdRevenue(user.name, task.title, AD_REVENUE_PER_TASK)
    showToast(`+${fmt(vipReward)} earned!`, 'success')
    onClose()
  }

  const pct  = Math.round((elapsed / duration) * 100)
  const left = duration - elapsed

  if (!task) return null

  const isVideoTask = task.type === 'video'
  const MediaIcon = task.type === 'music' ? Music2 : Tv
  const mediaColor = task.type === 'music' ? '#A855F7' : '#3B82F6'
  const mediaBg    = task.type === 'music' ? 'rgba(168,85,247,0.15)' : 'rgba(59,130,246,0.15)'

  return (
    <Modal open={!!task} onClose={onClose}
      title={task.type === 'music' ? 'Listen to Sponsored Music' : 'Watch Ad Video'}>

      {/* Media box */}
      {isVideoTask && phase !== 'ready' ? (
        // Real Adsterra video ad unit -- this is what actually earns ad
        // revenue, replacing the placeholder icon below for video tasks
        // once the user presses Start.
        <div className="rounded-xl mb-4 relative overflow-hidden">
          <AdBanner type="video" slot="task-video" />
          {phase === 'done' && (
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.65)' }}>
              <CheckCircle size={56} color="#22C55E" />
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl flex flex-col items-center justify-center mb-4"
          style={{ background: '#000', aspectRatio: '16/9', position: 'relative', overflow: 'hidden', minHeight: 160 }}>
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: mediaBg }}>
            <MediaIcon size={40} color={mediaColor} strokeWidth={1.5} />
          </div>
          <p className="text-xs mt-3" style={{ color: '#666' }}>
            {task.type === 'music' ? 'Sponsored Audio Track' : 'Advertisement Video'}
          </p>
          {phase === 'running' && (
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.65)' }}>
              <div className="text-center">
                <span className="text-5xl font-bold" style={{ color: '#F5C842' }}>{left}s</span>
                <Loader size={18} color="#9090A8" className="mx-auto mt-2 animate-spin" />
              </div>
            </div>
          )}
          {phase === 'done' && (
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.65)' }}>
              <CheckCircle size={56} color="#22C55E" />
            </div>
          )}
        </div>
      )}

      {/* Progress bar */}
      <div className="rounded-full h-2 mb-3" style={{ background: '#22223A' }}>
        <div className="h-2 rounded-full transition-all duration-200"
          style={{ width: pct + '%', background: 'linear-gradient(90deg,#D4A017,#F5C842)' }} />
      </div>

      <p className="text-center text-xs mb-4" style={{ color: '#9090A8' }}>
        {phase === 'ready'   && 'Press play to start'}
        {phase === 'running' && `${left} seconds remaining…`}
        {phase === 'done'    && 'Task complete! Claim your reward.'}
      </p>

      {phase !== 'done' ? (
        <button onClick={start} disabled={phase === 'running'}
          className="btn-gold w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
          {phase === 'ready'
            ? <><Play size={16} /> Start Task</>
            : <><Loader size={16} className="animate-spin" /> Please wait…</>}
        </button>
      ) : (
        <button onClick={claim}
          className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)', color: '#fff' }}>
          <CheckCircle size={16} /> Claim Reward
        </button>
      )}
    </Modal>
  )
}
