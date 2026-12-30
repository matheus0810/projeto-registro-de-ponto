'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { deleteCompany, insertCompany, updateCompany } from '@/lib/companies'
import { FOREIGN_KEY_VIOLATION, isDbError, UNIQUE_VIOLATION } from '@/lib/db'
import { requireAdmin } from '@/lib/session'

export type CompanyState = { name: string; error?: string; message?: string }

export async function saveCompany(id: number | null, _: CompanyState, form: FormData): Promise<CompanyState> {
  await requireAdmin()
  const name = String(form.get('name') ?? '').trim()
  if (!name) return { name, error: 'Nome é um campo obrigatório.' }
  if (name.length > 100) return { name, error: 'Nome deve ter até 100 caracteres.' }

  try {
    await (id === null ? insertCompany(name) : updateCompany(id, name))
  } catch (error) {
    if (!isDbError(error, UNIQUE_VIOLATION)) throw error
    return { name, error: 'Já existe uma empresa com este nome.' }
  }
  revalidatePath('/', 'layout')
  if (id !== null) redirect('/empresas?aviso=empresa-alterada')
  return { name: '', message: 'Empresa cadastrada com sucesso!' }
}

export type DeleteCompanyState = { type: 'success' | 'error'; message: string } | null

export async function removeCompany(_: DeleteCompanyState, form: FormData): Promise<DeleteCompanyState> {
  await requireAdmin()
  const id = Number(form.get('id'))
  if (!Number.isInteger(id)) return { type: 'error', message: 'Empresa inválida.' }
  try {
    await deleteCompany(id)
  } catch (error) {
    if (!isDbError(error, FOREIGN_KEY_VIOLATION)) throw error
    return { type: 'error', message: 'Não é possível excluir uma empresa com usuários.' }
  }
  revalidatePath('/', 'layout')
  return { type: 'success', message: 'Empresa excluída com sucesso.' }
}
