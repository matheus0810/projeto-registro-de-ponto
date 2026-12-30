import 'server-only'
import { formatSeconds, type Now } from './datas'
import { query, transaction } from './db'
import { emptyDay, getNextTime, getWorkedTime, type DayRecord } from './ponto'

const COLUMNS = 'work_date, time1, time2, time3, time4, worked_time'

export async function getDay(userId: number, date: string): Promise<DayRecord> {
  const rows = await query<DayRecord>(
    `SELECT ${COLUMNS} FROM working_hours WHERE user_id = $1 AND work_date = $2`,
    [userId, date],
  )
  return rows[0] ?? emptyDay(date)
}

export function getMonth(userId: number, month: string) {
  return query<DayRecord>(
    `SELECT ${COLUMNS} FROM working_hours
     WHERE user_id = $1 AND work_date >= $2::date AND work_date < $2::date + interval '1 month'`,
    [userId, `${month}-01`],
  )
}

/** Grava o próximo batimento do dia. Devolve false se os 4 já foram feitos. */
export function punch(userId: number, now: Now, forcedTime?: string): Promise<boolean> {
  return transaction(async (client) => {
    // A linha travada serializa batimentos simultâneos do mesmo usuário
    await client.query(
      `INSERT INTO working_hours (user_id, work_date) VALUES ($1, $2)
       ON CONFLICT (user_id, work_date) DO NOTHING`,
      [userId, now.date],
    )
    const { rows } = await client.query<DayRecord>(
      `SELECT ${COLUMNS} FROM working_hours WHERE user_id = $1 AND work_date = $2 FOR UPDATE`,
      [userId, now.date],
    )
    const column = getNextTime(rows[0])
    if (!column) return false

    const time = forcedTime ?? formatSeconds(now.seconds)
    const workedTime = getWorkedTime({ ...rows[0], [column]: time }, now.seconds)
    await client.query(
      `UPDATE working_hours SET ${column} = $1, worked_time = $2 WHERE user_id = $3 AND work_date = $4`,
      [time, workedTime, userId, now.date],
    )
    return true
  })
}

/** Resumo do dia e do mês, limitado a uma empresa e/ou à equipe de um chefe quando informados. */
export async function getManagerSummary(today: string, companyId: number | null, managerId: number | null) {
  const scope = '($1::int IS NULL OR u.company_id = $1) AND ($2::int IS NULL OR u.manager_id = $2)'
  const [[active], absent, [month]] = await Promise.all([
    query<{ total: number }>(
      `SELECT count(*)::int AS total FROM users u WHERE end_date IS NULL AND ${scope}`,
      [companyId, managerId],
    ),
    query<{ id: number; name: string }>(
      `SELECT id, name FROM users u
       WHERE end_date IS NULL AND ${scope} AND NOT EXISTS (
         SELECT 1 FROM working_hours w
         WHERE w.user_id = u.id AND w.work_date = $3 AND w.time1 IS NOT NULL
       )
       ORDER BY name, id`,
      [companyId, managerId, today],
    ),
    query<{ total: number }>(
      `SELECT coalesce(sum(w.worked_time), 0)::float8 AS total
       FROM working_hours w JOIN users u ON u.id = w.user_id
       WHERE ${scope} AND w.work_date >= $3::date AND w.work_date < $3::date + interval '1 month'`,
      [companyId, managerId, `${today.slice(0, 7)}-01`],
    ),
  ])
  return { activeUsers: active.total, absent, hoursInMonth: Math.trunc(month.total / 3600) }
}
