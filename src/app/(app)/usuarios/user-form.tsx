'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Alert } from '@/components/alert'
import { Field } from '@/components/field'
import { saveUser, type SaveState } from './actions'

const EMPTY = { name: '', email: '', start_date: '', end_date: '', is_admin: false }

export function UserFormCard({ id = null, initial = EMPTY }: { id?: number | null; initial?: SaveState['values'] }) {
  const [{ values, errors }, action, pending] = useActionState(saveUser.bind(null, id), {
    values: initial,
    errors: {},
  })
  return (
    <form action={action} className="card user-form" noValidate>
      {Object.keys(errors).length > 0 && <Alert type="error">Confira os campos destacados.</Alert>}
      <Field label="Nome" name="name" maxLength={100} defaultValue={values.name} error={errors.name} />
      <Field label="E-mail" name="email" type="email" defaultValue={values.email} error={errors.email} />
      <Field label="Senha" name="password" type="password" autoComplete="new-password" error={errors.password}
        hint={id === null ? undefined : 'Informe a senha para salvar qualquer alteração.'} />
      <Field label="Confirmação de senha" name="confirm_password" type="password" autoComplete="new-password"
        error={errors.confirm_password} />
      <Field label="Data de admissão" name="start_date" type="date" defaultValue={values.start_date} error={errors.start_date} />
      <Field label="Data de desligamento" name="end_date" type="date" defaultValue={values.end_date} error={errors.end_date} />
      <label className="checkbox">
        <input type="checkbox" name="is_admin" key={String(values.is_admin)} defaultChecked={values.is_admin} />
        Administrador
      </label>
      <div className="form-actions">
        <button className="button" disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</button>
        <Link className="button secondary" href="/usuarios">Cancelar</Link>
      </div>
    </form>
  )
}
