import type { Metadata } from 'next'
import { PageTitle } from '@/components/page-title'
import { requireAdmin } from '@/lib/session'
import { getFormOptions } from '../form-options'
import { UserFormCard } from '../user-form'

export const metadata: Metadata = { title: 'Novo usuário' }

export default async function NewUserPage() {
  await requireAdmin()
  const options = await getFormOptions()
  return (
    <>
      <PageTitle title="Novo usuário" subtitle="Cadastre um funcionário" />
      <UserFormCard {...options} />
    </>
  )
}
