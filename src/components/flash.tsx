'use client'

import { useEffect } from 'react'
import { Alert } from './alert'

const MESSAGES = {
  'acesso-negado': ['error', 'Acesso negado!'],
  'empresa-alterada': ['success', 'Empresa alterada com sucesso!'],
  'usuario-criado': ['success', 'Usuário cadastrado com sucesso!'],
  'usuario-alterado': ['success', 'Usuário alterado com sucesso!'],
} as const

/** Mensagem vinda de um redirecionamento (?aviso=...); some ao recarregar a página. */
export function Flash({ code }: { code?: string | string[] }) {
  useEffect(() => {
    if (code) window.history.replaceState(null, '', window.location.pathname)
  }, [code])

  if (typeof code !== 'string' || !Object.hasOwn(MESSAGES, code)) return null
  const [type, text] = MESSAGES[code as keyof typeof MESSAGES]
  return <Alert type={type}>{text}</Alert>
}
