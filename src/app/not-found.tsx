import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="centered">
      <div className="card stack">
        <h1>Página não encontrada</h1>
        <p className="muted">O endereço não existe ou o registro foi excluído.</p>
        <Link className="button" href="/">Ir para o ponto</Link>
      </div>
    </main>
  )
}
