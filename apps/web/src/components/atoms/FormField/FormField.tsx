import type { InputHTMLAttributes } from 'react'
import './FormField.css'

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }

export function FormField({ id, label, error, className = '', ...props }: FormFieldProps) {
  const errorId = error ? `${id}-error` : undefined
  return <div className={`form-field ${className}`.trim()}><label className="form-field__label" htmlFor={id}>{label}</label><input className="form-field__input" id={id} aria-invalid={Boolean(error)} aria-describedby={errorId} {...props} />{error && <span className="form-field__error" id={errorId} role="alert">{error}</span>}</div>
}
