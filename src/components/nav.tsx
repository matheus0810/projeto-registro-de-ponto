'use client'

import { CalendarDays, ChartNoAxesColumn, Fingerprint, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/', label: 'Registrar ponto', short: 'Ponto', icon: Fingerprint, admin: false },
  { href: '/relatorio-mensal', label: 'Relatório mensal', short: 'Mensal', icon: CalendarDays, admin: false },
  { href: '/relatorio-gerencial', label: 'Relatório gerencial', short: 'Gerencial', icon: ChartNoAxesColumn, admin: true },
  { href: '/usuarios', label: 'Usuários', short: 'Usuários', icon: Users, admin: true },
]

export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname()
  return (
    <nav className="nav" aria-label="Principal">
      {LINKS.filter((link) => isAdmin || !link.admin).map(({ href, label, short, icon: Icon }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined} aria-label={label}>
            <Icon size={20} aria-hidden="true" />
            <span className="nav-label">{label}</span>
            <span className="nav-short">{short}</span>
          </Link>
        )
      })}
    </nav>
  )
}
