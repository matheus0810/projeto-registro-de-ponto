'use client'

import { Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useActionState } from 'react'
import { Alert } from '@/components/alert'
import type { Company } from '@/lib/companies'
import type { User } from '@/lib/users'
import { removeCompany } from './actions'

export function CompanyList({ companies, users }: { companies: Company[]; users: User[] }) {
  const [state, action, pending] = useActionState(removeCompany, null)
  return (
    <>
      {state && <Alert type={state.type}>{state.message}</Alert>}
      {companies.map((company) => {
        const people = users.filter((user) => user.company_id === company.id)
        const managers = people.filter((user) => user.role === 'chefe')
        const unassigned = people.filter((user) => user.role === 'funcionario' && !user.manager_id)
        return (
          <section key={company.id} className="card">
            <form action={action} className="company-head"
              onSubmit={(event) => {
                if (!window.confirm(`Excluir a empresa ${company.name}?`)) event.preventDefault()
              }}>
              <h2>{company.name}</h2>
              <input type="hidden" name="id" value={company.id} />
              <Link className="icon-button" href={`/empresas/${company.id}`} aria-label={`Editar ${company.name}`}>
                <Pencil size={18} />
              </Link>
              <button className="icon-button danger" disabled={pending} aria-label={`Excluir ${company.name}`}>
                <Trash2 size={18} />
              </button>
            </form>
            {people.length === 0 && <p className="muted">Nenhum usuário nesta empresa.</p>}
            <ul className="tree">
              {managers.map((manager) => (
                <li key={manager.id}>
                  <Person user={manager} /> <span className="tag">Chefe</span>
                  <Team users={people.filter((user) => user.manager_id === manager.id)} />
                </li>
              ))}
              {unassigned.length > 0 && (
                <li><span className="muted">Sem chefe</span><Team users={unassigned} /></li>
              )}
            </ul>
          </section>
        )
      })}
    </>
  )
}

function Person({ user }: { user: User }) {
  return (
    <>
      <Link href={`/usuarios/${user.id}`}>{user.name}</Link>
      {user.end_date && <span className="muted"> (desligado)</span>}
    </>
  )
}

function Team({ users }: { users: User[] }) {
  if (users.length === 0) return null
  return <ul>{users.map((user) => <li key={user.id}><Person user={user} /></li>)}</ul>
}
