export function PageTitle({ title, subtitle, children }: {
  title: string
  subtitle: string
  children?: React.ReactNode
}) {
  return (
    <header className="page-title">
      <div>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
      </div>
      {children}
    </header>
  )
}
