import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button/Button'
import { FormField } from '../../atoms/FormField/FormField'
import { AuthSwitchLink } from '../../molecules/AuthSwitchLink/AuthSwitchLink'
import { LoginOptions } from '../../molecules/LoginOptions/LoginOptions'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'
import { SocialLogin, type SocialProvider } from '../../molecules/SocialLogin/SocialLogin'

export type LoginCredentials = { identity: string; password: string; rememberMe: boolean }
type LoginFormProps = { forgotPasswordHref: string; signupHref: string; socialProviders: SocialProvider[]; onSubmit?: (credentials: LoginCredentials) => void }

export function LoginForm({ forgotPasswordHref, signupHref, socialProviders, onSubmit }: LoginFormProps) {
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState<Partial<LoginCredentials>>({})
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Partial<LoginCredentials> = {}
    if (!identity.trim()) nextErrors.identity = 'Informe seu email ou usuário.'
    if (!password) nextErrors.password = 'Informe sua senha.'
    setErrors(nextErrors)
    setSubmitted(false)
    if (Object.keys(nextErrors).length === 0) {
      onSubmit?.({ identity: identity.trim(), password, rememberMe })
      setSubmitted(true)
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
                id="identity"
                label="Email ou usuário"
                name="identity"
                autoComplete="username"
                placeholder="usuario123"
                value={identity}
                error={errors.identity}
                onChange={(event) => setIdentity(event.target.value)}
              />
              <PasswordField
                value={password}
                error={errors.password}
                placeholder="******"
                showVisibilityToggle={false}
                onChange={setPassword}
              />
              <LoginOptions
                forgotPasswordHref={forgotPasswordHref}
                rememberMe={rememberMe}
                onRememberMeChange={setRememberMe}
              />
            </div>
          </div>
          <Button className="max-w-[318px] max-[1050px]:max-w-none" type="submit">Login</Button>
          {submitted && (
            <p className="-mt-5 w-full max-w-[318px] text-center text-xs text-accent max-[1050px]:max-w-none" role="status">
              Dados validados com sucesso.
            </p>
          )}
        </form>
        <SocialLogin providers={socialProviders} />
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
