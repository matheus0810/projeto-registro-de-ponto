import { isValidDate } from './datas'

export const ROLES = { funcionario: 'Funcionário', chefe: 'Chefe', admin: 'Administrador' } as const
export type Role = keyof typeof ROLES

export type UserForm = {
  name: string
  email: string
  password: string
  confirm_password: string
  start_date: string
  end_date: string
  role: Role
  company_id: number | null
  manager_id: number | null
}

export type UserErrors = Partial<Record<keyof UserForm, string>>

export function validateUser(user: UserForm): UserErrors {
  const errors: UserErrors = {}

  if (!user.name) errors.name = 'Nome é um campo obrigatório.'
  else if (user.name.length > 100) errors.name = 'Nome deve ter até 100 caracteres.'

  if (!user.email) errors.email = 'E-mail é um campo obrigatório.'
  else if (user.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
    errors.email = 'E-mail inválido.'
  }

  if (!user.start_date) errors.start_date = 'Data de admissão é um campo obrigatório.'
  else if (!isValidDate(user.start_date)) {
    errors.start_date = 'Data de admissão deve seguir o padrão dd/mm/aaaa.'
  }

  if (user.end_date && !isValidDate(user.end_date)) {
    errors.end_date = 'Data de desligamento deve seguir o padrão dd/mm/aaaa.'
  }

  if (!user.password) errors.password = 'Senha é um campo obrigatório.'
  // O bcrypt ignora tudo que passa de 72 bytes
  else if (new TextEncoder().encode(user.password).length > 72) errors.password = 'Senha muito longa.'
  if (!user.confirm_password) {
    errors.confirm_password = 'Confirmação de senha é um campo obrigatório.'
  }
  if (user.password && user.confirm_password && user.password !== user.confirm_password) {
    errors.password = errors.confirm_password = 'As senhas não são iguais.'
  }

  // O administrador é do sistema; os demais pertencem a uma empresa
  if (!Object.hasOwn(ROLES, user.role)) errors.role = 'Perfil inválido.'
  else if (user.role !== 'admin' && !user.company_id) errors.company_id = 'Empresa é um campo obrigatório.'

  return errors
}
