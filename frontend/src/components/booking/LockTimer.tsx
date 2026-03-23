import { useState, useEffect, useRef } from 'react'

interface Props {
  expiresAt: string
  onExpired?: () => void
}

export default function LockTimer({ expiresAt, onExpired }: Props) {
  const [remaining, setRemaining] = useState(0)
  // Stable ref so the interval is not reset when the parent re-renders with a new callback reference
  const onExpiredRef = useRef(onExpired)
  useEffect(() => { onExpiredRef.current = onExpired }, [onExpired])

  useEffect(() => {
    const calc = () => {
      const ms = new Date(expiresAt).getTime() - Date.now()
      if (ms <= 0) {
        setRemaining(0)
        onExpiredRef.current?.()
        return
      }
      setRemaining(Math.floor(ms / 1000))
    }
    calc()
    const interval = setInterval(calc, 1000)
    return () => clearInterval(interval)
  }, [expiresAt])

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const isUrgent = remaining < 120

  return (
    <div className={`flex items-center gap-1.5 text-sm font-mono ${isUrgent ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
      <span>⏱</span>
      <span>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  )
}
