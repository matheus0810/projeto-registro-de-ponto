'use client'

import { Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useActionState } from 'react'
import { Alert } from '@/components/alert'
import { formatShortDate } from '@/lib/datas'
import type { User } from '@/lib/users'
import { removeUser } from './actions'

export function UsersTable({ users }: { users: User[] }) {
  const [state, action, pending] = useActionState(removeUser, null)
  return (
    <>
      {state && <Alert type={state.type}>{state.message}</Alert>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">E-mail</th>
              <th scope="col">Admissão</th>
              <th scope="col">Desligamento</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <th scope="row">{user.name} {user.is_admin && <span className="tag">Admin</span>}</th>
                <td>{user.email}</td>
                <td>{formatShortDate(user.start_date)}</td>
                <td>{user.end_date && formatShortDate(user.end_date)}</td>
                <td>
                  <form action={action} className="row-actions"
                    onSubmit={(event) => {
                      if (!window.confirm(`Excluir o usuário ${user.name}?`)) event.preventDefault()
                    }}>
                    <Link className="icon-button" href={`/usuarios/${user.id}`} aria-label={`Editar ${user.name}`}>
                      <Pencil size={18} />
                    </Link>
                    <input type="hidden" name="id" value={user.id} />
                    <button className="icon-button danger" disabled={pending} aria-label={`Excluir ${user.name}`}>
                      <Trash2 size={18} />
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
