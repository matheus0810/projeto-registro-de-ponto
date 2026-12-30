import 'server-only'
import { listCompanies } from '@/lib/companies'
import { listUsers } from '@/lib/users'

/** Empresas e chefes ativos para os seletores; `currentManager` entra mesmo se já desligado. */
export async function getFormOptions(currentManager: number | null = null) {
  const [companies, users] = await Promise.all([listCompanies(), listUsers()])
  const managers = users
    .filter((user) => user.role === 'chefe' && (!user.end_date || user.id === currentManager))
    .map(({ id, name, company_id }) => ({ id, name, company_id }))
  return { companies, managers }
}
