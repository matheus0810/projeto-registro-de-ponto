import { LogOut } from 'lucide-react'
import { logout } from '@/app/login/actions'
import { Clocks } from '@/components/clocks'
import { Logo } from '@/components/logo'
import { Nav } from '@/components/nav'
import { getNow } from '@/lib/datas'
import { getWorkedTime, isWorking } from '@/lib/ponto'
import { requireUser } from '@/lib/session'
import { getDay } from '@/lib/working-hours'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const now = getNow()
  const day = await getDay(user.id, now.date)

  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <Nav role={user.role} />
        <Clocks seconds={getWorkedTime(day, now.seconds)} running={isWorking(day)} />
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
