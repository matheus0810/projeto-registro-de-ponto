import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageTitle } from '@/components/page-title'
import { requireAdmin } from '@/lib/session'
import { getUser } from '@/lib/users'
import { getFormOptions } from '../form-options'
import { UserFormCard } from '../user-form'

export const metadata: Metadata = { title: 'Editar usuário' }

export default async function EditUserPage({ params }: PageProps<'/usuarios/[id]'>) {
  await requireAdmin()
  const { id } = await params
  const user = /^\d{1,9}$/.test(id) ? await getUser(Number(id)) : undefined
  if (!user) notFound()

  const { name, email, start_date, end_date, role, company_id, manager_id } = user
  const options = await getFormOptions(manager_id)
  return (
    <>
      <PageTitle title="Editar usuário" subtitle={name} />
      <UserFormCard id={user.id} {...options}
        initial={{ name, email, start_date, end_date: end_date ?? '', role, company_id, manager_id }} />
    </>
  )
}
