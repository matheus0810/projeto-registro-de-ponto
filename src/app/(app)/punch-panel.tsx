'use client'

import { Check } from 'lucide-react'
import { useActionState } from 'react'
import { Alert } from '@/components/alert'
import { registerPunch } from './actions'

export function PunchPanel({ next, children }: { next: string | null; children: React.ReactNode }) {
  const [state, action, pending] = useActionState(registerPunch, null)
  return (
    <>
      {state && <Alert type={state.type}>{state.message}</Alert>}
      <section className="card punch">
        {children}
        <form action={action}>
          <button className="button large" disabled={pending || !next}>
            <Check size={22} aria-hidden="true" />
            {pending ? 'Registrando…' : next ? 'Bater o ponto' : 'Dia completo'}
          </button>
          <p className="muted">{next ? `Próximo batimento: ${next}` : 'Os 4 batimentos de hoje já foram feitos.'}</p>
        </form>
      </section>
      {next && (
        <form action={action} className="simulate">
          <label htmlFor="forcedTime">Simular batimento em outra hora</label>
          <input id="forcedTime" name="forcedTime" type="time" step="1" required />
          <button className="button secondary" disabled={pending}>Simular ponto</button>
        </form>
      )}
    </>
  )
}
