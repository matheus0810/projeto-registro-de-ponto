import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageTitle } from '@/components/page-title'
import { getCompany } from '@/lib/companies'
import { requireAdmin } from '@/lib/session'
import { CompanyForm } from '../company-form'

export const metadata: Metadata = { title: 'Editar empresa' }

export default async function EditCompanyPage({ params }: PageProps<'/empresas/[id]'>) {
  await requireAdmin()
  const { id } = await params
  const company = /^\d{1,9}$/.test(id) ? await getCompany(Number(id)) : undefined
  if (!company) notFound()
  return (
    <>
      <PageTitle title="Editar empresa" subtitle={company.name} />
      <CompanyForm id={company.id} name={company.name} />
    </>
  )
}
