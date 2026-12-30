'use server'

import { revalidatePath } from 'next/cache'
import { getNow, normalizeTime } from '@/lib/datas'
import { requireUser } from '@/lib/session'
import { punch } from '@/lib/working-hours'

export type PunchState = { type: 'success' | 'error'; message: string } | null

export async function registerPunch(_: PunchState, form: FormData): Promise<PunchState> {
  const user = await requireUser()

  const forced = form.get('forcedTime')
  let forcedTime: string | undefined
  if (forced) {
    const time = normalizeTime(String(forced))
    if (!time) return { type: 'error', message: 'Informe a hora no formato HH:MM ou HH:MM:SS.' }
    forcedTime = time
  }

  const saved = await punch(user.id, getNow(), forcedTime)
  revalidatePath('/', 'layout')
  return saved
    ? { type: 'success', message: 'Ponto inserido com sucesso!' }
    : { type: 'error', message: 'Você já fez os 4 batimentos do dia!' }
}
