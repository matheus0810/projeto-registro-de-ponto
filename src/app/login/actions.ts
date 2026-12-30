'use server'

import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { createSession, destroySession } from '@/lib/session'
import { getUserWithPassword } from '@/lib/users'

export type LoginState = {
  email: string
  message?: string
  errors?: { email?: string; password?: string }
}

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim()
  const password = String(form.get('password') ?? '')

  if (!email || !password) {
    return {
      email,
      errors: {
        email: email ? undefined : 'E-mail é um campo obrigatório.',
        password: password ? undefined : 'Por favor, informe a senha.',
      },
    }
  }

  const user = await getUserWithPassword(email)
  if (user?.end_date) return { email, message: 'Usuário está desligado da empresa.' }
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return { email, message: 'Usuário ou senha inválidos.' }
  }

  await createSession(user.id)
  redirect('/')
}

export async function logout() {
  await destroySession()
  redirect('/login')
}
