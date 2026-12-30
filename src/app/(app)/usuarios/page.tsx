import type { Metadata } from 'next'
import Link from 'next/link'
import { Flash } from '@/components/flash'
import { PageTitle } from '@/components/page-title'
import { requireAdmin } from '@/lib/session'
import { listUsers } from '@/lib/users'
import { UsersTable } from './users-table'

export const metadata: Metadata = { title: 'Usuários' }

export default async function UsersPage({ searchParams }: PageProps<'/usuarios'>) {
  await requireAdmin()
  return (
    <>
      <PageTitle title="Usuários" subtitle="Mantenha os dados dos usuários atualizados">
        <Link className="button" href="/usuarios/novo">Novo usuário</Link>
      </PageTitle>
      <Flash code={(await searchParams).aviso} />
      <UsersTable users={await listUsers()} />
    </>
  )
}
