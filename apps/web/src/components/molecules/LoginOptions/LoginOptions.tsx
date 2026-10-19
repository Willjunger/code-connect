import { Checkbox } from '../../atoms/Checkbox/Checkbox'

type LoginOptionsProps = {
  rememberMe: boolean
  onRememberMeChange: (checked: boolean) => void
}

export function LoginOptions({ rememberMe, onRememberMeChange }: LoginOptionsProps) {
  return (
    <div className="flex items-center gap-4">
      <Checkbox
        id="login-remember-me"
        label="Lembrar-me"
        name="rememberMe"
        checked={rememberMe}
        onChange={(event) => onRememberMeChange(event.target.checked)}
      />
    </div>
  )
}
