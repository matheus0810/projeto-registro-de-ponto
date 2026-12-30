import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { getUser } from './users'

const COOKIE = 'sessao'
const DURATION = 12 * 60 * 60

function getSecret() {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET não está definida ou tem menos de 32 caracteres.')
  }
  return new TextEncoder().encode(secret)
}

export async function createSession(userId: number) {
  const token = await new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(userId))
    .setExpirationTime(`${DURATION}s`)
    .sign(getSecret())
  const store = await cookies()
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DURATION,
  })
}

export async function destroySession() {
  const store = await cookies()
  store.delete(COOKIE)
}

/** Usuário logado, relido do banco: desligamento e troca de perfil valem na hora. */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null
  const secret = getSecret()
  const payload = await jwtVerify(token, secret, { algorithms: ['HS256'] }).then(
    (result) => result.payload,
    () => null,
  )
  if (!payload) return null
  const user = await getUser(Number(payload.sub))
  return user && !user.end_date ? user : null
})

export async function requireUser() {
  return (await getCurrentUser()) ?? redirect('/login')
}

export async function requireAdmin() {
  const user = await requireUser()
  if (!user.is_admin) redirect('/?aviso=acesso-negado')
  return user
}
