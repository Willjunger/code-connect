import { LoginForm, type LoginCredentials } from '../../organisms/LoginForm/LoginForm'
import { AuthLayout } from '../../templates/AuthLayout/AuthLayout'

const loginConfig = {
  banner: {
    sources: {
      desktop: { src: '/auth-login-desktop.webp', width: 407, height: 636 },
      tablet: { src: '/auth-login-tablet.webp', width: 528, height: 415 },
      mobile: { src: '/auth-login-mobile.webp', width: 296, height: 360 },
    },
    alt: 'Pessoa usando a plataforma Code Connect',
  },
  signupHref: '#cadastro',
}

type LoginPageProps = {
  pending?: boolean
  error?: string | null
  notice?: string | null
  onSubmit?: (credentials: LoginCredentials) => void | Promise<void>
}

export function LoginPage({ pending, error, notice, onSubmit }: LoginPageProps) {
  return (
    <AuthLayout
      bannerSources={loginConfig.banner.sources}
      bannerAlt={loginConfig.banner.alt}
      ariaLabel="Acesso à plataforma"
    >
      <LoginForm
        signupHref={loginConfig.signupHref}
        pending={pending}
        error={error}
        notice={notice}
        onSubmit={onSubmit}
      />
    </AuthLayout>
  )
}
