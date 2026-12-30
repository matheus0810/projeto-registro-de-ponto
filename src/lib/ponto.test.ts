import { describe, expect, it } from 'vitest'
import { formatClock, getMonthDays, getNow, getPeriods, isValidDate, normalizeTime, parseTime } from './datas'
import {
  buildMonthlyReport, emptyDay, getActiveClock, getBalance, getExitTime, getNextTime, getWorkedTime,
  type DayRecord,
} from './ponto'
import { validateUser } from './usuario'

const day = (times: string[], worked_time = 0, work_date = '2024-05-08'): DayRecord => ({
  ...emptyDay(work_date),
  ...Object.fromEntries(times.map((time, i) => [`time${i + 1}`, time])),
  worked_time,
})
const at = parseTime

describe('batimentos', () => {
  it('segue a ordem e termina no quarto', () => {
    expect(getNextTime(day([]))).toBe('time1')
    expect(getNextTime(day(['08:00:00', '12:00:00']))).toBe('time3')
    expect(getNextTime(day(['08:00:00', '12:00:00', '13:00:00', '17:00:00']))).toBeNull()
  })

  it('alterna o relógio ativo', () => {
    const times = ['08:00:00', '12:00:00', '13:00:00', '17:00:00']
    expect([0, 1, 2, 3, 4].map((n) => getActiveClock(day(times.slice(0, n))))).toEqual([
      'exitTime', 'workedTime', 'exitTime', 'workedTime', null,
    ])
  })

  it('conta turnos abertos até agora', () => {
    expect(getWorkedTime(day([]), at('10:00'))).toBe(0)
    expect(getWorkedTime(day(['08:00:00']), at('10:30'))).toBe(2.5 * 3600)
    expect(getWorkedTime(day(['08:00:00', '12:00:00']), at('12:40'))).toBe(4 * 3600)
    expect(getWorkedTime(day(['08:00:00', '12:00:00', '13:00:00']), at('15:00'))).toBe(6 * 3600)
    expect(getWorkedTime(day(['08:00:00', '12:00:00', '13:00:00', '18:00:00']), at('23:00'))).toBe(9 * 3600)
  })

  it('prevê a hora de saída', () => {
    const exit = (times: string[], now: string) => formatClock(getExitTime(day(times), at(now)))
    expect(exit([], '09:00')).toBe('17:00:00')
    expect(exit([], '20:00')).toBe('04:00:00')
    expect(exit(['08:00:00'], '10:00')).toBe('16:00:00')
    expect(exit(['08:00:00', '12:00:00'], '12:30')).toBe('16:30:00')
    expect(exit(['08:00:00', '12:00:00', '13:00:00'], '15:00')).toBe('17:00:00')
    expect(exit(['08:00:00', '12:00:00', '13:00:00', '17:45:00'], '20:00')).toBe('17:45:00')
  })
})

describe('saldo', () => {
  const today = '2024-05-08' // quarta-feira
  const veteran = { start_date: '2000-01-01', end_date: null }
  it('por dia', () => {
    expect(getBalance(day(['08:00:00'], 8 * 3600), today, veteran)).toBe('-')
    expect(getBalance(day(['08:00:00'], 9 * 3600), today, veteran)).toBe('+01:00:00')
    expect(getBalance(day(['08:00:00'], 7.5 * 3600), today, veteran)).toBe('-00:30:00')
    expect(getBalance(emptyDay('2024-05-07'), today, veteran)).toBe('-08:00:00')
    expect(getBalance(emptyDay(today), today, veteran)).toBe('')
    expect(getBalance(emptyDay('2024-05-09'), today, veteran)).toBe('')
    expect(getBalance(emptyDay('2024-05-04'), today, veteran)).toBe('')
  })

  it('mensal, contando dias úteis até hoje', () => {
    const report = buildMonthlyReport('2024-05', [day(['08:00:00'], 9 * 3600)], { date: today, seconds: 0 }, veteran)
    expect(report.days).toHaveLength(31)
    expect(report.workedTime).toBe(9 * 3600)
    expect(report.balance).toBe((9 - 6 * 8) * 3600)
  })

  it('não cobra dias fora do vínculo nem hoje sem batimento', () => {
    const now = { date: today, seconds: 0 }
    const balance = (start_date: string, end_date: string | null, records: DayRecord[] = []) =>
      buildMonthlyReport('2024-05', records, now, { start_date, end_date }).balance / 3600
    expect(balance(today, null)).toBe(0)
    expect(balance('2024-05-06', null)).toBe(-16)
    expect(balance('2000-01-01', '2024-05-02')).toBe(-16)
    expect(balance(today, null, [day(['08:00:00'], 9 * 3600)])).toBe(1)
  })

  it('respeita o período escolhido, não o mês atual', () => {
    const report = buildMonthlyReport('2024-02', [day(['08:00:00'], 8 * 3600, '2024-02-29')], { date: today, seconds: 0 }, veteran)
    expect(report.days.at(-1)).toMatchObject({ work_date: '2024-02-29', time1: '08:00:00' })
    expect(report.balance).toBe((8 - 21 * 8) * 3600)
    expect(buildMonthlyReport('2024-06', [], { date: today, seconds: 0 }, veteran).balance).toBe(0)
  })
})

describe('datas', () => {
  it('usa o fuso de São Paulo', () => {
    expect(getNow(new Date('2024-05-09T01:30:15Z'))).toEqual({ date: '2024-05-08', seconds: at('22:30:15') })
    expect(getNow(new Date('2024-05-08T03:00:00Z'))).toEqual({ date: '2024-05-08', seconds: 0 })
  })
  it('valida entradas', () => {
    expect(['8:00', '08:30', '08:30:15', '24:00', 'x'].map(normalizeTime)).toEqual([null, '08:30:00', '08:30:15', null, null])
    expect(['2024-02-29', '2023-02-29', '29/02/2024', ''].map(isValidDate)).toEqual([true, false, false, false])
  })
  it('monta meses e períodos', () => {
    expect(getMonthDays('2023-02')).toHaveLength(28)
    const periods = getPeriods('2024-05-08')
    expect([periods.length, periods[0], periods.at(-1)]).toEqual([36, '2024-12', '2022-01'])
  })
})

describe('usuário', () => {
  const valid = {
    name: 'Ana', email: 'ana@empresa.com', password: 'x', confirm_password: 'x',
    start_date: '2024-01-01', end_date: '', role: 'funcionario' as const, company_id: 1, manager_id: null,
  }
  it('exige empresa de chefe e funcionário, mas não do administrador', () => {
    expect(validateUser({ ...valid, company_id: null })).toEqual({ company_id: 'Empresa é um campo obrigatório.' })
    expect(validateUser({ ...valid, company_id: null, role: 'chefe' })).toHaveProperty('company_id')
    expect(validateUser({ ...valid, company_id: null, role: 'admin' })).toEqual({})
    expect(validateUser({ ...valid, role: 'x' as 'chefe' })).toHaveProperty('role')
  })
  it('valida os campos', () => {
    expect(validateUser(valid)).toEqual({})
    expect(Object.keys(validateUser({ ...valid, name: '', email: 'ana', start_date: '' }))).toEqual(['name', 'email', 'start_date'])
    expect(validateUser({ ...valid, confirm_password: 'y' })).toEqual({
      password: 'As senhas não são iguais.', confirm_password: 'As senhas não são iguais.',
    })
  })
})
