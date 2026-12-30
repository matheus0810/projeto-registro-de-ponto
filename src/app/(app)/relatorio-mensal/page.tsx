import type { Metadata } from 'next'
import Form from 'next/form'
import { PageTitle } from '@/components/page-title'
import { formatMonth, formatSeconds, formatShortDate, formatWeekday, getNow, getPeriods, isWeekend } from '@/lib/datas'
import { buildMonthlyReport, formatBalance, TIME_COLUMNS, TIME_LABELS } from '@/lib/ponto'
import { requireUser } from '@/lib/session'
import { listVisibleUsers } from '@/lib/users'
import { getMonth } from '@/lib/working-hours'

export const metadata: Metadata = { title: 'Relatório mensal' }

const tone = (balance: string) =>
  balance.startsWith('+') ? 'positive' : balance.length > 1 ? 'negative' : undefined

export default async function MonthlyReportPage({ searchParams }: PageProps<'/relatorio-mensal'>) {
  const user = await requireUser()
  const params = await searchParams
  const now = getNow()

  const periods = getPeriods(now.date)
  const period = periods.find((month) => month === params.periodo) ?? now.date.slice(0, 7)
  // A escolha só vale dentro do que o perfil pode ver
  const users = await listVisibleUsers(user)
  const selected = users.find(({ id }) => String(id) === params.usuario) ?? user

  const report = buildMonthlyReport(period, await getMonth(selected.id, period), now, selected)
  const balance = formatBalance(report.balance)

  return (
    <>
      <PageTitle title="Relatório mensal" subtitle="Acompanhe seu saldo de horas" />

      <Form action="/relatorio-mensal" className="filters" key={`${selected.id}-${period}`}>
        {user.role !== 'funcionario' && (
          <div className="field">
            <label htmlFor="usuario">Usuário</label>
            <select id="usuario" name="usuario" defaultValue={selected.id}>
              {users.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="periodo">Período</label>
          <select id="periodo" name="periodo" defaultValue={period}>
            {periods.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}
          </select>
        </div>
        <button className="button">Consultar</button>
      </Form>

      <dl className="totals">
        <div><dt>Horas trabalhadas</dt><dd className="digits">{formatSeconds(report.workedTime)}</dd></div>
        <div><dt>Saldo mensal</dt><dd className={`digits ${tone(balance)}`}>{balance}</dd></div>
      </dl>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Dia</th>
              {TIME_COLUMNS.map((column) => <th scope="col" key={column}>{TIME_LABELS[column]}</th>)}
              <th scope="col">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {report.days.map((day) => (
              <tr key={day.work_date} data-weekend={isWeekend(day.work_date)} data-today={day.work_date === now.date}>
                <th scope="row">
                  {formatShortDate(day.work_date)} <span className="muted">{formatWeekday(day.work_date)}</span>
                </th>
                {TIME_COLUMNS.map((column) => <td key={column}>{day[column]}</td>)}
                <td className={tone(day.balance)}>{day.balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
