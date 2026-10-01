import { useState } from 'react'
import { FormField } from '../../atoms/FormField/FormField'
import './PasswordField.css'

type PasswordFieldProps = { value: string; error?: string; onChange: (value: string) => void }

export function PasswordField({ value, error, onChange }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return <div className="password-field"><FormField id="password" label="Senha" type={visible ? 'text' : 'password'} value={value} error={error} autoComplete="current-password" onChange={(event) => onChange(event.target.value)} /><button className="password-field__toggle" type="button" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVisible((current) => !current)}>{visible ? 'Ocultar' : 'Mostrar'}</button></div>
}
