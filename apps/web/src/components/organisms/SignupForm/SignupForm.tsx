import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button/Button'
import { Checkbox } from '../../atoms/Checkbox/Checkbox'
import { FormField } from '../../molecules/FormField/FormField'
import { AuthSwitchLink } from '../../molecules/AuthSwitchLink/AuthSwitchLink'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'

export type SignupCredentials = {
  name: string
  email: string
  password: string
  rememberMe: boolean
}

type SignupFormProps = {
  loginHref: string
  pending?: boolean
  error?: string | null
  onSubmit?: (credentials: SignupCredentials) => void | Promise<void>
}

type SignupErrors = Partial<Record<'name' | 'email' | 'password', string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SignupForm({ loginHref, pending = false, error, onSubmit }: SignupFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState<SignupErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const normalizedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()
    const nextErrors: SignupErrors = {}

    if (!normalizedName) nextErrors.name = 'Informe seu nome completo.'
    if (!normalizedEmail) nextErrors.email = 'Informe seu email.'
    else if (!emailPattern.test(normalizedEmail)) nextErrors.email = 'Informe um email válido.'
    if (!password) nextErrors.password = 'Informe sua senha.'
    else if (password.length < 8 || !/\S/.test(password)) nextErrors.password = 'Use ao menos 8 caracteres e um caractere não vazio.'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length === 0) {
      void onSubmit?.({ name: normalizedName, email: normalizedEmail, password, rememberMe })
    }
  }

  return (
    <div className="grid w-full max-w-[346px] gap-6 max-[1050px]:max-w-[479px]">
      <div className="grid gap-8">
        <form className="grid w-full gap-8" noValidate onSubmit={handleSubmit}>
          <header className="grid gap-6">
            <h1 className="m-0 text-3xl leading-normal font-semibold text-foreground max-[1050px]:text-2xl">Cadastro</h1>
            <p className="m-0 text-xl leading-normal text-foreground">Olá! Preencha seus dados.</p>
          </header>
          <div className="grid gap-4">
            <FormField
              id="signup-name"
              label="Nome"
              name="name"
              autoComplete="name"
              placeholder="Nome completo"
              value={name}
              error={errors.name}
              onChange={(event) => setName(event.target.value)}
            />
            <FormField
              id="signup-email"
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Digite seu email"
              value={email}
              error={errors.email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <div className="grid gap-2">
              <PasswordField
                id="signup-password"
                name="password"
                value={password}
                error={errors.password}
                autoComplete="new-password"
                placeholder="******"
                showVisibilityToggle={false}
                onChange={setPassword}
              />
              <Checkbox
                id="signup-remember-me"
                label="Lembrar-me"
                name="rememberMe"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
            </div>
          </div>
          <Button type="submit" disabled={pending}>{pending ? 'Cadastrando...' : 'Cadastrar'}</Button>
          {error && <p className="-mt-5 text-center text-sm text-danger" role="alert">{error}</p>}
        </form>
      </div>
      <AuthSwitchLink
        prompt="Já tem conta?"
        linkLabel="Faça seu login!"
        href={loginHref}
        icon="login"
        layout="inline"
      />
    </div>
  )
}
