'use client'

import { useEffect, useState } from 'react'
import { formatClock } from '@/lib/datas'

/** Relógio que parte de um valor do servidor e avança enquanto `running`. */
export function Ticker({ seconds, running }: { seconds: number; running: boolean }) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    setElapsed(0)
    if (!running) return
    const start = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(id)
  }, [seconds, running])

  return <span className="digits">{formatClock(seconds + elapsed)}</span>
}
