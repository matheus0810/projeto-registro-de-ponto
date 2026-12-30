import { LogOut } from 'lucide-react'
import { logout } from '@/app/login/actions'
import { Logo } from '@/components/logo'
import { Nav } from '@/components/nav'
import { Ticker } from '@/components/ticker'
import { getNow } from '@/lib/datas'
import { getActiveClock, getExitTime, getWorkedTime } from '@/lib/ponto'
import { requireUser } from '@/lib/session'
import { getDay } from '@/lib/working-hours'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const now = getNow()
  const day = await getDay(user.id, now.date)
  const activeClock = getActiveClock(day)

  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <Nav isAdmin={user.is_admin} />
        <dl className="clocks">
          <div data-active={activeClock === 'workedTime'}>
            <dt>Horas trabalhadas</dt>
            <dd><Ticker seconds={Math.abs(getWorkedTime(day, now.seconds))} running={activeClock === 'workedTime'} /></dd>
          </div>
          <div data-active={activeClock === 'exitTime'}>
            <dt>Hora de saída</dt>
            <dd><Ticker seconds={getExitTime(day, now.seconds)} running={activeClock === 'exitTime'} /></dd>
          </div>
        </dl>
        <div className="account">
          <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
          <span className="account-name">{user.name}</span>
          <form action={logout}>
            <button className="icon-button" aria-label="Sair" title="Sair"><LogOut size={18} /></button>
          </form>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  )
}
