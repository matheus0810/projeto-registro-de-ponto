import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/logo'
import { getCurrentUser } from '@/lib/session'
import { LoginForm } from './login-form'

export const metadata: Metadata = { title: 'Entrar' }

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/')
  return (
    <main className="login">
      <div className="login-brand">
        <Logo />
        <p>Seu dia em quatro batimentos.</p>
        <div className="login-day" aria-hidden="true"><i /><i /></div>
      </div>
      <div className="login-panel">
        <LoginForm />
      </div>
    </main>
  )
}
