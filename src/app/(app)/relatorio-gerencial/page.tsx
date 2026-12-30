import type { Metadata } from 'next'
import { PageTitle } from '@/components/page-title'
import { getNow } from '@/lib/datas'
import { requireAdmin } from '@/lib/session'
import { getManagerSummary } from '@/lib/working-hours'

export const metadata: Metadata = { title: 'Relatório gerencial' }

export default async function ManagerReportPage() {
  await requireAdmin()
  const { activeUsers, absent, hoursInMonth } = await getManagerSummary(getNow().date)

  return (
    <>
      <PageTitle title="Relatório gerencial" subtitle="Resumo das horas trabalhadas dos funcionários" />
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
