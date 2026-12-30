export const TIME_ZONE = 'America/Sao_Paulo'

export type Now = { date: string; seconds: number }

/** Data (aaaa-mm-dd) e segundos desde a meia-noite, no horário de São Paulo. */
export function getNow(instant = new Date()): Now {
  const [date, time] = instant.toLocaleString('sv-SE', { timeZone: TIME_ZONE }).split(' ')
  return { date, seconds: parseTime(time) }
}

export function parseTime(time: string): number {
  const [h, m, s = 0] = time.split(':').map(Number)
  return h * 3600 + m * 60 + s
}

/** Aceita HH:MM ou HH:MM:SS e devolve HH:MM:SS; null se for inválida. */
export function normalizeTime(time: string): string | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(time.trim())
  return match ? `${match[1]}:${match[2]}:${match[3] ?? '00'}` : null
}

export function formatSeconds(seconds: number): string {
  const total = Math.trunc(Math.abs(seconds))
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}

/** Como formatSeconds, mas dando a volta na meia-noite: é uma hora do dia. */
export function formatClock(seconds: number): string {
  return formatSeconds(((seconds % 86400) + 86400) % 86400)
}

const toUTC = (date: string) => new Date(`${date}T00:00:00Z`)

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = toUTC(date)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date)
}

export function isWeekend(date: string): boolean {
  return [0, 6].includes(toUTC(date).getUTCDay())
}

/** Dia útil que já começou: o dia de hoje conta. */
export function isPastWorkday(date: string, today: string): boolean {
  return !isWeekend(date) && date <= today
}

/** Todas as datas de um mês aaaa-mm. */
export function getMonthDays(month: string): string[] {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  return Array.from({ length: lastDay }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
}

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  toUTC(date).toLocaleDateString('pt-BR', { ...options, timeZone: 'UTC' })

export const formatLongDate = (date: string) =>
  format(date, { day: '2-digit', month: 'long', year: 'numeric' })
export const formatWeekday = (date: string) => format(date, { weekday: 'long' })
export const formatMonth = (month: string) =>
  format(`${month}-01`, { month: 'long', year: 'numeric' })
export const formatShortDate = (date: string) => date.split('-').reverse().join('/')

/** Os 36 meses do ano atual e dos dois anteriores, do mais novo para o mais antigo. */
export function getPeriods(today: string): string[] {
  const year = Number(today.slice(0, 4))
  return [year, year - 1, year - 2].flatMap((y) =>
    Array.from({ length: 12 }, (_, i) => `${y}-${String(12 - i).padStart(2, '0')}`),
  )
}
