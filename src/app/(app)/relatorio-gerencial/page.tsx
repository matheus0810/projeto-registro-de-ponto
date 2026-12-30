import type { Metadata } from 'next'
import Form from 'next/form'
import { PageTitle } from '@/components/page-title'
import { listCompanies } from '@/lib/companies'
import { getNow } from '@/lib/datas'
import { requireManager } from '@/lib/session'
import { getManagerSummary } from '@/lib/working-hours'

export const metadata: Metadata = { title: 'Relatório gerencial' }

export default async function ManagerReportPage({ searchParams }: PageProps<'/relatorio-gerencial'>) {
  const user = await requireManager()
  const isAdmin = user.role === 'admin'
  const { empresa } = await searchParams
  const companies = isAdmin ? await listCompanies() : []
  const company = companies.find(({ id }) => String(id) === empresa)
  const { activeUsers, absent, hoursInMonth } = await getManagerSummary(
    getNow().date,
    company?.id ?? null,
    isAdmin ? null : user.id,
  )

  return (
    <>
      <PageTitle title="Relatório gerencial" subtitle={isAdmin ? 'Resumo das horas trabalhadas dos funcionários' : 'Resumo das horas trabalhadas da sua equipe'} />
      {companies.length > 0 && (
        <Form action="/relatorio-gerencial" className="filters" key={company?.id}>
          <div className="field">
            <label htmlFor="empresa">Empresa</label>
            <select id="empresa" name="empresa" defaultValue={company?.id ?? ''}>
              <option value="">Todas</option>
              {companies.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <button className="button">Consultar</button>
        </Form>
      )}
      <dl className="totals">
        <div><dt>Funcionários ativos</dt><dd className="digits">{activeUsers}</dd></div>
        <div><dt>Faltas hoje</dt><dd className="digits">{absent.length}</dd></div>
        <div><dt>Horas no mês</dt><dd className="digits">{hoursInMonth.toLocaleString('pt-BR')}</dd></div>
      </dl>
      {absent.length > 0 && (
        <section className="card">
          <h2>Faltosos do dia</h2>
          <p className="muted">Funcionários que ainda não bateram o ponto</p>
          <ul className="people">
            {absent.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul>
        </section>
      )}
    </>
  )
}
