import 'server-only'
import { query } from './db'

export type Company = { id: number; name: string }

export const listCompanies = () => query<Company>('SELECT id, name FROM companies ORDER BY name')

export async function getCompany(id: number): Promise<Company | undefined> {
  return (await query<Company>('SELECT id, name FROM companies WHERE id = $1', [id]))[0]
}

export const insertCompany = (name: string) => query('INSERT INTO companies (name) VALUES ($1)', [name])

export const updateCompany = (id: number, name: string) =>
  query('UPDATE companies SET name = $1 WHERE id = $2', [name, id])

export const deleteCompany = (id: number) => query('DELETE FROM companies WHERE id = $1', [id])
