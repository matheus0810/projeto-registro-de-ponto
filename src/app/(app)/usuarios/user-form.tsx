'use client'

import Link from 'next/link'
import { startTransition, useActionState, useState } from 'react'
import { Alert } from '@/components/alert'
import { Field } from '@/components/field'
import type { Company } from '@/lib/companies'
import { ROLES, type Role } from '@/lib/usuario'
import { saveUser, type SaveState } from './actions'

const EMPTY: SaveState['values'] = {
  name: '', email: '', start_date: '', end_date: '', role: 'funcionario', company_id: null, manager_id: null,
}

type Props = {
  id?: number | null
  initial?: SaveState['values']
  companies: Company[]
  managers: { id: number; name: string; company_id: number | null }[]
}

export function UserFormCard({ id = null, initial = EMPTY, companies, managers }: Props) {
  const [{ values, errors }, action, pending] = useActionState(saveUser.bind(null, id), {
    values: initial,
    errors: {},
  })
  const [role, setRole] = useState(initial.role)
  const [companyId, setCompanyId] = useState(String(initial.company_id ?? ''))
  const [managerId, setManagerId] = useState(String(initial.manager_id ?? ''))
  const team = managers.filter((manager) => String(manager.company_id) === companyId)

  return (
    // onSubmit em vez de action: o React limparia os campos depois de um erro
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        startTransition(() => action(form))
      }}
      className="card user-form" noValidate>
      {Object.keys(errors).length > 0 && <Alert type="error">Confira os campos destacados.</Alert>}
      <Field label="Nome" name="name" maxLength={100} defaultValue={values.name} error={errors.name} />
      <Field label="E-mail" name="email" type="email" defaultValue={values.email} error={errors.email} />
      <Field label="Senha" name="password" type="password" autoComplete="new-password" error={errors.password}
        hint={id === null ? undefined : 'Informe a senha para salvar qualquer alteração.'} />
      <Field label="Confirmação de senha" name="confirm_password" type="password" autoComplete="new-password"
        error={errors.confirm_password} />
      <Field label="Data de admissão" name="start_date" type="date" defaultValue={values.start_date} error={errors.start_date} />
      <Field label="Data de desligamento" name="end_date" type="date" defaultValue={values.end_date} error={errors.end_date} />
      <Select label="Perfil" name="role" value={role} onChange={(value) => setRole(value as Role)} error={errors.role}
        options={Object.entries(ROLES).map(([value, name]) => ({ id: value, name }))} />
      {role !== 'admin' && (
        <Select label="Empresa" name="company_id" value={companyId} error={errors.company_id}
          empty={companies.length > 0 ? 'Selecione a empresa' : 'Cadastre uma empresa primeiro'}
          onChange={(value) => { setCompanyId(value); setManagerId('') }} options={companies} />
      )}
      {role === 'funcionario' && (
        <Select label="Chefe" name="manager_id" value={managerId} error={errors.manager_id}
          empty={companyId && team.length === 0 ? 'Esta empresa ainda não tem chefe' : 'Sem chefe'}
          onChange={setManagerId} options={team} />
      )}
      <div className="form-actions">
        <button className="button" disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</button>
        <Link className="button secondary" href="/usuarios">Cancelar</Link>
      </div>
    </form>
  )
}

function Select({ label, name, value, onChange, options, empty, error }: {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  options: { id: number | string; name: string }[]
  empty?: string
  error?: string
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} value={value} onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error} aria-describedby={error ? `${name}-nota` : undefined}>
        {empty && <option value="">{empty}</option>}
        {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
      </select>
      {error && <p id={`${name}-nota`} className="field-error">{error}</p>}
    </div>
  )
}
