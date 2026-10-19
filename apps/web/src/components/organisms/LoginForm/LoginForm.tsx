import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button/Button'
import { FormField } from '../../molecules/FormField/FormField'
import { AuthSwitchLink } from '../../molecules/AuthSwitchLink/AuthSwitchLink'
import { LoginOptions } from '../../molecules/LoginOptions/LoginOptions'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'

export type LoginCredentials = { email: string; password: string; rememberMe: boolean }
type LoginFormProps = {
  signupHref: string
  pending?: boolean
  error?: string | null
  notice?: string | null
  onSubmit?: (credentials: LoginCredentials) => void | Promise<void>
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm({ signupHref, pending = false, error, notice, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState<Partial<Record<'email' | 'password', string>>>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const normalizedEmail = email.trim().toLowerCase()
    const nextErrors: Partial<Record<'email' | 'password', string>> = {}
    if (!normalizedEmail) nextErrors.email = 'Informe seu email.'
    else if (!emailPattern.test(normalizedEmail)) nextErrors.email = 'Informe um email válido.'
    if (!password) nextErrors.password = 'Informe sua senha.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      void onSubmit?.({ email: normalizedEmail, password, rememberMe })
    }
  }

  return (
    <div className="grid w-full max-w-[346px] gap-6 max-[1050px]:max-w-[479px]">
      <div className="grid justify-items-center gap-8">
        <form className="grid w-full justify-items-center gap-8" noValidate onSubmit={handleSubmit}>
          <div className="grid w-full max-w-[318px] gap-10 max-[1050px]:max-w-none">
            <header className="grid gap-6">
              <h1 className="m-0 text-3xl leading-normal font-semibold text-foreground max-[1050px]:text-2xl">Login</h1>
              <p className="m-0 text-xl leading-normal text-foreground">Boas-vindas! Faça seu login.</p>
            </header>
            <div className="grid gap-4">
              <FormField
                id="email"
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Digite seu email"
                value={email}
                error={errors.email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <PasswordField
                value={password}
                error={errors.password}
                placeholder="******"
                showVisibilityToggle={false}
                onChange={setPassword}
              />
              <LoginOptions
                rememberMe={rememberMe}
                onRememberMeChange={setRememberMe}
              />
            </div>
          </div>
          <Button className="max-w-[318px] max-[1050px]:max-w-none" type="submit" disabled={pending}>{pending ? 'Entrando...' : 'Login'}</Button>
          {error && <p className="-mt-5 text-center text-sm text-danger" role="alert">{error}</p>}
          {notice && <p className="-mt-5 text-center text-sm text-accent" role="status">{notice}</p>}
        </form>
      </div>
      <AuthSwitchLink
        prompt="Ainda não tem conta?"
        linkLabel="Crie seu cadastro!"
        href={signupHref}
        icon="assignment"
        layout="stacked"
      />
    </div>
  )
}
