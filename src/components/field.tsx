type Props = React.ComponentProps<'input'> & { label: string; name: string; error?: string; hint?: string }

export function Field({ label, name, error, hint, ...input }: Props) {
  const note = error ?? hint
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={!!error}
        aria-describedby={note ? `${name}-nota` : undefined} {...input} />
      {note && <p id={`${name}-nota`} className={error ? 'field-error' : 'muted'}>{note}</p>}
    </div>
  )
}
