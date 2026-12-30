import type { Metadata } from 'next'
import { Flash } from '@/components/flash'
import { PageTitle } from '@/components/page-title'
import { listCompanies } from '@/lib/companies'
import { requireAdmin } from '@/lib/session'
import { listUsers } from '@/lib/users'
import { CompanyForm } from './company-form'
import { CompanyList } from './company-list'

export const metadata: Metadata = { title: 'Empresas' }

export default async function CompaniesPage({ searchParams }: PageProps<'/empresas'>) {
  await requireAdmin()
  const [companies, users] = await Promise.all([listCompanies(), listUsers()])
  return (
    <>
      <PageTitle title="Empresas" subtitle="Cada empresa com seus chefes e funcionários" />
      <Flash code={(await searchParams).aviso} />
      <CompanyForm />
      <CompanyList companies={companies} users={users} />
    </>
  )
}
