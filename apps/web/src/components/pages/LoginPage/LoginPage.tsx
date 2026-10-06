import { LoginForm } from '../../organisms/LoginForm/LoginForm'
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
  forgotPasswordHref: '#recuperar-senha',
  signupHref: '#cadastro',
  socialProviders: [
    { label: 'Github', href: '#github', iconSrc: '/Github.png', iconWidth: 33, iconHeight: 32 },
    { label: 'Gmail', href: '#google', iconSrc: '/Google.png', iconWidth: 28, iconHeight: 28 },
  ],
}

export function LoginPage() {
  return (
    <AuthLayout
      bannerSources={loginConfig.banner.sources}
      bannerAlt={loginConfig.banner.alt}
      ariaLabel="Acesso à plataforma"
    >
      <LoginForm
        forgotPasswordHref={loginConfig.forgotPasswordHref}
        signupHref={loginConfig.signupHref}
        socialProviders={loginConfig.socialProviders}
      />
    </AuthLayout>
  )
}
