import 'server-only'
import bcrypt from 'bcryptjs'
import { query } from './db'
import type { UserForm } from './usuario'

export type User = {
  id: number
  name: string
  email: string
  start_date: string
  end_date: string | null
  is_admin: boolean
}

const COLUMNS = 'id, name, email, start_date, end_date, is_admin'

export const listUsers = () => query<User>(`SELECT ${COLUMNS} FROM users ORDER BY name, id`)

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
  user.is_admin,
]

export async function insertUser(user: UserForm) {
  await query(
    `INSERT INTO users (name, email, password, start_date, end_date, is_admin)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    await toParams(user),
  )
}

export async function updateUser(id: number, user: UserForm) {
  await query(
    `UPDATE users SET name = $1, email = $2, password = $3, start_date = $4, end_date = $5, is_admin = $6
     WHERE id = $7`,
    [...(await toParams(user)), id],
  )
}

export const deleteUser = (id: number) => query('DELETE FROM users WHERE id = $1', [id])
