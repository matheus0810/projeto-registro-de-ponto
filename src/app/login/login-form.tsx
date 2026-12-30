'use client'

import { useActionState } from 'react'
import { Alert } from '@/components/alert'
import { Field } from '@/components/field'
import { login } from './actions'

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { email: '' })
  return (
    <form action={action} className="stack" noValidate>
      <h1>Entrar</h1>
      {state.message && <Alert type="error">{state.message}</Alert>}
      <Field label="E-mail" name="email" type="email" autoComplete="username" autoFocus
        defaultValue={state.email} error={state.errors?.email} />
      <Field label="Senha" name="password" type="password" autoComplete="current-password"
        error={state.errors?.password} />
      <button className="button large" disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
    </form>
  )
}
