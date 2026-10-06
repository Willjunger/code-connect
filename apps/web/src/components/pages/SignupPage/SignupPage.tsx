import { SignupForm } from '../../organisms/SignupForm/SignupForm'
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
  socialProviders: [
    { label: 'Github', href: '#github', iconSrc: '/Github.png', iconWidth: 33, iconHeight: 32 },
    { label: 'Gmail', href: '#google', iconSrc: '/Google.png', iconWidth: 28, iconHeight: 28 },
  ],
}

export function SignupPage() {
  return (
    <AuthLayout
      bannerSources={signupConfig.banner.sources}
      bannerAlt={signupConfig.banner.alt}
      ariaLabel="Cadastro na plataforma"
    >
      <SignupForm
        loginHref={signupConfig.loginHref}
        socialProviders={signupConfig.socialProviders}
      />
    </AuthLayout>
  )
}
