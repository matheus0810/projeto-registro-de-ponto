'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Alert } from '@/components/alert'
import { Field } from '@/components/field'
import { saveCompany } from './actions'

export function CompanyForm({ id = null, name = '' }: { id?: number | null; name?: string }) {
  const [state, action, pending] = useActionState(saveCompany.bind(null, id), { name })
  return (
    <>
      {state.message && <Alert type="success">{state.message}</Alert>}
      <form action={action} className="card stack" noValidate>
        <Field label={id === null ? 'Nova empresa' : 'Nome'} name="name" maxLength={100}
          defaultValue={state.name} error={state.error} />
        <div className="form-actions">
          <button className="button" disabled={pending}>{id === null ? 'Cadastrar empresa' : 'Salvar'}</button>
          {id !== null && <Link className="button secondary" href="/empresas">Cancelar</Link>}
        </div>
      </form>
    </>
  )
}
