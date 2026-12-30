import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageTitle } from '@/components/page-title'
import { requireAdmin } from '@/lib/session'
import { getUser } from '@/lib/users'
import { UserFormCard } from '../user-form'

export const metadata: Metadata = { title: 'Editar usuário' }

export default async function EditUserPage({ params }: PageProps<'/usuarios/[id]'>) {
  await requireAdmin()
  const { id } = await params
  const user = /^\d{1,9}$/.test(id) ? await getUser(Number(id)) : undefined
  if (!user) notFound()

  const { name, email, start_date, end_date, is_admin } = user
  return (
    <>
      <PageTitle title="Editar usuário" subtitle={name} />
      <UserFormCard id={user.id} initial={{ name, email, start_date, end_date: end_date ?? '', is_admin }} />
    </>
  )
}
