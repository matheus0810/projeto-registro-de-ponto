import { CircleAlert, CircleCheck } from 'lucide-react'

export function Alert({ type, children }: { type: 'success' | 'error'; children: React.ReactNode }) {
  const Icon = type === 'success' ? CircleCheck : CircleAlert
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`alert ${type}`}>
      <Icon size={20} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
