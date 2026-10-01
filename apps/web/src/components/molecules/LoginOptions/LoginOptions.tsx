import { Checkbox } from '../../atoms/Checkbox/Checkbox'
import './LoginOptions.css'

export function LoginOptions({ forgotPasswordHref }: { forgotPasswordHref: string }) {
  return <div className="login-options"><Checkbox id="remember-me" label="Lembrar-me" name="rememberMe" /><a href={forgotPasswordHref}>Esqueci a senha</a></div>
}
