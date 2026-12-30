import { formatSeconds, getMonthDays, isWeekend, parseTime, type Now } from './datas'

export const DAILY_TIME = 8 * 60 * 60

export const TIME_COLUMNS = ['time1', 'time2', 'time3', 'time4'] as const
export type TimeColumn = (typeof TIME_COLUMNS)[number]
export type Times = Record<TimeColumn, string | null>
export type DayRecord = Times & { work_date: string; worked_time: number }

export const TIME_LABELS: Record<TimeColumn, string> = {
  time1: 'Entrada 1',
  time2: 'Saída 1',
  time3: 'Entrada 2',
  time4: 'Saída 2',
}

export function emptyDay(date: string): DayRecord {
  return { work_date: date, time1: null, time2: null, time3: null, time4: null, worked_time: 0 }
}

/** Próximo batimento do dia, ou null se os 4 já foram feitos. */
export function getNextTime(times: Times): TimeColumn | null {
  return TIME_COLUMNS.find((column) => !times[column]) ?? null
}

/** Qual relógio anda: a hora de saída enquanto se está fora, as horas trabalhadas enquanto se está dentro. */
export function getActiveClock(times: Times): 'exitTime' | 'workedTime' | null {
  const next = getNextTime(times)
  if (!next) return null
  return next === 'time1' || next === 'time3' ? 'exitTime' : 'workedTime'
}

const interval = (start: string | null, end: string | null, now: number) =>
  start ? (end ? parseTime(end) : now) - parseTime(start) : 0

/** Segundos trabalhados no dia; um turno aberto conta até agora. */
export function getWorkedTime(t: Times, now: number): number {
  return interval(t.time1, t.time2, now) + interval(t.time3, t.time4, now)
}

export function getLunchTime(t: Times, now: number): number {
  return interval(t.time2, t.time3, now)
}

/** Hora de saída prevista para completar 8h, em segundos desde a meia-noite. */
export function getExitTime(t: Times, now: number): number {
  if (!t.time1) return now + DAILY_TIME
  if (t.time4) return parseTime(t.time4)
  return parseTime(t.time1) + DAILY_TIME + getLunchTime(t, now)
}

export type Employment = { start_date: string; end_date: string | null }

/**
 * Se o dia cobra a jornada de 8h: dia útil com batimento ou, sem batimento,
 * dia útil já encerrado entre a admissão e o desligamento.
 */
export function isDueDay(day: DayRecord, today: string, { start_date, end_date }: Employment): boolean {
  const date = day.work_date
  if (isWeekend(date)) return false
  if (day.time1) return true
  return date < today && date >= start_date && (!end_date || date <= end_date)
}

/** Saldo do dia: '' (nada a cobrar), '-' (exatas 8h) ou ±HH:MM:SS. */
export function getBalance(day: DayRecord, today: string, employment: Employment): string {
  if (!day.time1 && !isDueDay(day, today, employment)) return ''
  if (day.worked_time === DAILY_TIME) return '-'
  return formatBalance(day.worked_time - DAILY_TIME)
}

export function formatBalance(seconds: number): string {
  return `${seconds >= 0 ? '+' : '-'}${formatSeconds(seconds)}`
}

export function buildMonthlyReport(month: string, records: DayRecord[], now: Now, employment: Employment) {
  const byDate = new Map(records.map((record) => [record.work_date, record]))
  const days = getMonthDays(month).map((date) => byDate.get(date) ?? emptyDay(date))
  const workedTime = days.reduce((sum, day) => sum + day.worked_time, 0)
  const workdays = days.filter((day) => isDueDay(day, now.date, employment)).length
  return {
    days: days.map((day) => ({ ...day, balance: getBalance(day, now.date, employment) })),
    workedTime,
    balance: workedTime - workdays * DAILY_TIME,
  }
}
