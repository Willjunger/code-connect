import type { InputHTMLAttributes } from 'react'

type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & { id: string; label: string; error?: string }

export function FormField({ id, label, error, className = '', ...props }: FormFieldProps) {
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className={`grid gap-2 ${className}`.trim()}>
      <label className="text-lg leading-normal text-foreground" htmlFor={id}>{label}</label>
      <input
        className="min-h-[39px] w-full rounded border-2 border-transparent bg-muted px-3.5 py-1.5 text-sm leading-normal text-surface outline-none placeholder:text-surface placeholder:opacity-100 focus:border-accent focus:ring-2 focus:ring-accent/20 aria-invalid:border-danger aria-invalid:focus:border-danger"
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[props['aria-describedby'], errorId].filter(Boolean).join(' ') || undefined}
      />
      {error && <span className="text-xs leading-tight text-danger" id={errorId} role="alert">{error}</span>}
    </div>
  )
}
