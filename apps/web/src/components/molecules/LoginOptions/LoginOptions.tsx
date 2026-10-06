import { Checkbox } from '../../atoms/Checkbox/Checkbox'

type LoginOptionsProps = {
  forgotPasswordHref: string
  rememberMe: boolean
  onRememberMeChange: (checked: boolean) => void
}

export function LoginOptions({ forgotPasswordHref, rememberMe, onRememberMeChange }: LoginOptionsProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Checkbox
        id="login-remember-me"
        label="Lembrar-me"
        name="rememberMe"
        checked={rememberMe}
        onChange={(event) => onRememberMeChange(event.target.checked)}
      />
      <a
        className="text-center text-sm leading-normal text-foreground hover:text-accent focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent"
        href={forgotPasswordHref}
      >
        Esqueci a senha
      </a>
    </div>
  )
}
