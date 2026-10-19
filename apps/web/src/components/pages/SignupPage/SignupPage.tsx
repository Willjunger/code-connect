import { SignupForm, type SignupCredentials } from '../../organisms/SignupForm/SignupForm'
import { AuthLayout } from '../../templates/AuthLayout/AuthLayout'

const signupConfig = {
  banner: {
    sources: {
      desktop: { src: '/auth-signup-desktop.webp', width: 407, height: 683 },
      tablet: { src: '/auth-signup-tablet.webp', width: 481, height: 415 },
      mobile: { src: '/auth-signup-mobile.webp', width: 296, height: 360 },
    },
    alt: 'Pessoa usando a plataforma Code Connect durante o cadastro',
  },
  loginHref: '#login',
}

type SignupPageProps = {
  pending?: boolean
  error?: string | null
  onSubmit?: (credentials: SignupCredentials) => void | Promise<void>
}

export function SignupPage({ pending, error, onSubmit }: SignupPageProps) {
  return (
    <AuthLayout
      bannerSources={signupConfig.banner.sources}
      bannerAlt={signupConfig.banner.alt}
      ariaLabel="Cadastro na plataforma"
    >
      <SignupForm
        loginHref={signupConfig.loginHref}
        pending={pending}
        error={error}
        onSubmit={onSubmit}
      />
    </AuthLayout>
  )
}
