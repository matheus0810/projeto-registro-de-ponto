'use client'

import { useEffect, useState } from 'react'
import { formatSeconds } from '@/lib/datas'
import { DAILY_TIME } from '@/lib/ponto'

/** Horas trabalhadas e quanto falta (ou passou) das 8h; andam enquanto `running`. */
export function Clocks({ seconds, running }: { seconds: number; running: boolean }) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    setElapsed(0)
    if (!running) return
    const start = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(id)
  }, [seconds, running])

  const worked = seconds + elapsed
  const remaining = DAILY_TIME - worked
  return (
    <dl className="clocks" data-active={running}>
      <div>
        <dt>Horas trabalhadas</dt>
        <dd className="digits">{formatSeconds(worked)}</dd>
      </div>
      <div>
        <dt>{remaining >= 0 ? 'Faltam hoje' : 'Horas extras'}</dt>
        <dd className="digits">{formatSeconds(remaining)}</dd>
      </div>
    </dl>
  )
}
