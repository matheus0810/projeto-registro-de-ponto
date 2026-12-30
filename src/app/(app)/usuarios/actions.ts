'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { FOREIGN_KEY_VIOLATION, isDbError, UNIQUE_VIOLATION } from '@/lib/db'
import { requireAdmin } from '@/lib/session'
import { deleteUser, getUser, hasTeam, insertUser, updateUser } from '@/lib/users'
import { validateUser, type Role, type UserErrors, type UserForm } from '@/lib/usuario'

export type SaveState = {
  values: Omit<UserForm, 'password' | 'confirm_password'>
  errors: UserErrors
}

export async function saveUser(id: number | null, _: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin()

  const text = (key: string) => String(form.get(key) ?? '')
  const parseId = (key: string) => (/^\d{1,9}$/.test(text(key)) ? Number(text(key)) : null)
  const role = text('role') as Role
  const values = {
    name: text('name').trim(),
    email: text('email').trim().toLowerCase(),
    start_date: text('start_date'),
    end_date: text('end_date'),
    role,
    company_id: role === 'admin' ? null : parseId('company_id'),
    manager_id: role === 'funcionario' ? parseId('manager_id') : null,
  }
  const user = { ...values, password: text('password'), confirm_password: text('confirm_password') }

  const errors = validateUser(user)
  if (user.manager_id !== null) {
    const manager = await getUser(user.manager_id)
    if (manager?.role !== 'chefe' || manager.company_id !== user.company_id || manager.id === id) {
      errors.manager_id = 'Escolha um chefe da mesma empresa.'
    }
  }
  if (id !== null && (await hasTeam(id))) {
    if (role !== 'chefe') errors.role = 'Este chefe tem equipe. Mude o chefe dos funcionários antes.'
    else if ((await getUser(id))?.company_id !== user.company_id) {
      errors.company_id = 'Este chefe tem equipe nesta empresa. Mude o chefe dos funcionários antes.'
    }
  }
  if (Object.keys(errors).length > 0) return { values, errors }

  try {
    await (id === null ? insertUser(user) : updateUser(id, user))
  } catch (error) {
    if (!isDbError(error, UNIQUE_VIOLATION)) throw error
    return { values, errors: { email: 'Já existe um usuário com este e-mail.' } }
  }

  revalidatePath('/', 'layout')
  redirect(`/usuarios?aviso=${id === null ? 'usuario-criado' : 'usuario-alterado'}`)
}

export type DeleteState = { type: 'success' | 'error'; message: string } | null

export async function removeUser(_: DeleteState, form: FormData): Promise<DeleteState> {
  await requireAdmin()
  const id = Number(form.get('id'))
  if (!Number.isInteger(id)) return { type: 'error', message: 'Usuário inválido.' }

  try {
    await deleteUser(id)
  } catch (error) {
    if (!isDbError(error, FOREIGN_KEY_VIOLATION)) throw error
    const message = (await hasTeam(id))
      ? 'Não é possível excluir um chefe que tem equipe.'
      : 'Não é possível excluir o usuário com registros de ponto.'
    return { type: 'error', message }
  }
  revalidatePath('/', 'layout')
  return { type: 'success', message: 'Usuário excluído com sucesso.' }
}
