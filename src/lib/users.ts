import 'server-only'
import bcrypt from 'bcryptjs'
import { query } from './db'
import type { Role, UserForm } from './usuario'

export type User = {
  id: number
  name: string
  email: string
  start_date: string
  end_date: string | null
  role: Role
  company_id: number | null
  manager_id: number | null
}

const COLUMNS = `id, name, email, start_date, end_date, company_id, manager_id,
  CASE WHEN is_admin THEN 'admin' WHEN is_manager THEN 'chefe' ELSE 'funcionario' END AS role`

export const listUsers = () => query<User>(`SELECT ${COLUMNS} FROM users ORDER BY name, id`)

/** De quem `user` pode ver o relatório: todos (admin), ele e a equipe (chefe) ou só ele. */
export async function listVisibleUsers(user: User): Promise<User[]> {
  if (user.role === 'admin') return listUsers()
  if (user.role === 'funcionario') return [user]
  return query<User>(`SELECT ${COLUMNS} FROM users WHERE id = $1 OR manager_id = $1 ORDER BY name, id`, [user.id])
}

export async function hasTeam(id: number): Promise<boolean> {
  return (await query('SELECT 1 FROM users WHERE manager_id = $1 LIMIT 1', [id])).length > 0
}

export async function getUser(id: number): Promise<User | undefined> {
  return (await query<User>(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]))[0]
}

export async function getUserWithPassword(email: string) {
  const rows = await query<User & { password: string }>(
    `SELECT ${COLUMNS}, password FROM users WHERE lower(email) = lower($1)`,
    [email],
  )
  return rows[0]
}

const toParams = async (user: UserForm) => [
  user.name,
  user.email,
  await bcrypt.hash(user.password, 10),
  user.start_date,
  user.end_date || null,
  user.role === 'admin',
  user.role === 'chefe',
  user.company_id,
  user.manager_id,
]

export async function insertUser(user: UserForm) {
  await query(
    `INSERT INTO users (name, email, password, start_date, end_date, is_admin,
       is_manager, company_id, manager_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    await toParams(user),
  )
}

export async function updateUser(id: number, user: UserForm) {
  await query(
    `UPDATE users SET name = $1, email = $2, password = $3, start_date = $4, end_date = $5, is_admin = $6,
       is_manager = $7, company_id = $8, manager_id = $9
     WHERE id = $10`,
    [...(await toParams(user)), id],
  )
}

export const deleteUser = (id: number) => query('DELETE FROM users WHERE id = $1', [id])
