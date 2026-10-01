import type { InputHTMLAttributes } from 'react'
import './Checkbox.css'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string }

export function Checkbox({ id, label, ...props }: CheckboxProps) {
  return <label className="checkbox"><input className="checkbox__input" id={id} type="checkbox" aria-label={label} {...props} /><span className="checkbox__control" aria-hidden="true">✓</span><span>{label}</span></label>
}
