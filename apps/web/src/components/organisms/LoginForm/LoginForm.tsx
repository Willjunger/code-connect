import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button/Button'
import { FormField } from '../../atoms/FormField/FormField'
import { LoginOptions } from '../../molecules/LoginOptions/LoginOptions'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'
import { SocialLogin, type SocialProvider } from '../../molecules/SocialLogin/SocialLogin'
import './LoginForm.css'

type LoginCredentials = { identity: string; password: string }
type LoginFormProps = { forgotPasswordHref: string; signupHref: string; socialProviders: SocialProvider[]; onSubmit?: (credentials: LoginCredentials) => void }

export function LoginForm({ forgotPasswordHref, signupHref, socialProviders, onSubmit }: LoginFormProps) {
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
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
      onSubmit?.({ identity: identity.trim(), password })
      setSubmitted(true)
    }
  }

  return <div className="login-form"><header className="login-form__header"><h1>Login</h1><p>Boas-vindas! Faça seu login.</p></header><form noValidate onSubmit={handleSubmit}><div className="login-form__fields"><FormField id="identity" label="Email ou usuário" name="identity" autoComplete="username" value={identity} error={errors.identity} onChange={(event) => setIdentity(event.target.value)} /><PasswordField value={password} error={errors.password} onChange={setPassword} /><LoginOptions forgotPasswordHref={forgotPasswordHref} /></div><Button type="submit">Login</Button>{submitted && <p className="login-form__success" role="status">Dados validados com sucesso.</p>}</form><SocialLogin providers={socialProviders} /><div className="login-form__signup"><span>Ainda não tem conta?</span><a href={signupHref}>Crie seu cadastro! <span aria-hidden="true">▣</span></a></div></div>
}
