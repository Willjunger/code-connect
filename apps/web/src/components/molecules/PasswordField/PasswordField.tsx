import { useState } from 'react'
import { FormField } from '../../atoms/FormField/FormField'

type PasswordFieldProps = {
  id?: string
  name?: string
  label?: string
  value: string
  error?: string
  autoComplete?: string
  placeholder?: string
  showVisibilityToggle?: boolean
  onChange: (value: string) => void
}

export function PasswordField({
  id = 'password',
  name = 'password',
  label = 'Senha',
  value,
  error,
  autoComplete = 'current-password',
  placeholder,
  showVisibilityToggle = true,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className={`relative${showVisibilityToggle ? ' [&_input]:pr-[70px]' : ''}`}>
      <FormField
        id={id}
        name={name}
        label={label}
        type={visible ? 'text' : 'password'}
        value={value}
        error={error}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {showVisibilityToggle && (
        <button
          className="absolute top-[39px] right-3 cursor-pointer border-0 bg-transparent p-0.5 text-xs font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-foreground"
          type="button"
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      )}
    </div>
  )
}
