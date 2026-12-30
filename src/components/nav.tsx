'use client'

import { Building2, CalendarDays, ChartNoAxesColumn, Fingerprint, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Role } from '@/lib/usuario'

const LINKS = [
  { href: '/', label: 'Registrar ponto', short: 'Ponto', icon: Fingerprint, roles: ['funcionario', 'chefe', 'admin'] },
  { href: '/relatorio-mensal', label: 'Relatório mensal', short: 'Mensal', icon: CalendarDays, roles: ['funcionario', 'chefe', 'admin'] },
  { href: '/relatorio-gerencial', label: 'Relatório gerencial', short: 'Gerencial', icon: ChartNoAxesColumn, roles: ['chefe', 'admin'] },
  { href: '/empresas', label: 'Empresas', short: 'Empresas', icon: Building2, roles: ['admin'] },
  { href: '/usuarios', label: 'Usuários', short: 'Usuários', icon: Users, roles: ['admin'] },
]

export function Nav({ role }: { role: Role }) {
  const pathname = usePathname()
  return (
    <nav className="nav" aria-label="Principal">
      {LINKS.filter((link) => link.roles.includes(role)).map(({ href, label, short, icon: Icon }) => {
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
