import type { Metadata } from 'next'
import { Flash } from '@/components/flash'
import { PageTitle } from '@/components/page-title'
import { formatLongDate, formatWeekday, getNow } from '@/lib/datas'
import { getNextTime, TIME_COLUMNS, TIME_LABELS } from '@/lib/ponto'
import { requireUser } from '@/lib/session'
import { getDay } from '@/lib/working-hours'
import { PunchPanel } from './punch-panel'

export const metadata: Metadata = { title: 'Registrar ponto' }

export default async function PunchPage({ searchParams }: PageProps<'/'>) {
  const user = await requireUser()
  const { date } = getNow()
  const day = await getDay(user.id, date)
  const next = getNextTime(day)

  return (
    <>
      <PageTitle title="Registrar ponto" subtitle="Mantenha seu ponto consistente!" />
      <Flash code={(await searchParams).aviso} />
      <PunchPanel next={next && TIME_LABELS[next]}>
        <h2>{formatLongDate(date)}</h2>
        <p className="muted capitalize">{formatWeekday(date)}</p>
        <ol className="track">
          {TIME_COLUMNS.map((column) => (
            <li key={column} data-done={!!day[column]} data-next={column === next}>
              <span className="track-label">{TIME_LABELS[column]}</span>
              <span className="digits">{day[column] ?? '--:--'}</span>
            </li>
          ))}
        </ol>
      </PunchPanel>
    </>
  )
}
