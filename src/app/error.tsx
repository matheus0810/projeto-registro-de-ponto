'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="centered">
      <div className="card stack">
        <h1>Algo deu errado</h1>
        <p className="muted">Não foi possível concluir a operação. Tente de novo em instantes.</p>
        <button className="button" onClick={reset}>Tentar de novo</button>
      </div>
    </main>
  )
}
