import { LoginForm } from '../../organisms/LoginForm/LoginForm'
import { AuthLayout } from '../../templates/AuthLayout/AuthLayout'

const loginConfig = {
  banner: { src: '/IMG_1 - Desktop.png', alt: 'Pessoa usando a plataforma Code Connect' },
  forgotPasswordHref: '#recuperar-senha',
  signupHref: '#cadastro',
  socialProviders: [
    { label: 'Github', href: '#github', iconSrc: '/Github.png' },
    { label: 'Google', href: '#google', iconSrc: '/Google.png' },
  ],
}

export function LoginPage() {
  return <AuthLayout bannerSrc={loginConfig.banner.src} bannerAlt={loginConfig.banner.alt}><LoginForm forgotPasswordHref={loginConfig.forgotPasswordHref} signupHref={loginConfig.signupHref} socialProviders={loginConfig.socialProviders} /></AuthLayout>
}
