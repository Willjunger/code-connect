import type { ReactNode } from 'react'
import { AuthBanner } from '../../organisms/AuthBanner/AuthBanner'
import './AuthLayout.css'

type AuthLayoutProps = { bannerSrc: string; bannerAlt: string; children: ReactNode }

export function AuthLayout({ bannerSrc, bannerAlt, children }: AuthLayoutProps) {
  return <main className="auth-layout"><div className="auth-layout__decoration auth-layout__decoration--top" aria-hidden="true" /><div className="auth-layout__decoration auth-layout__decoration--bottom" aria-hidden="true" /><section className="auth-layout__card" aria-label="Acesso à plataforma"><AuthBanner src={bannerSrc} alt={bannerAlt} /><div className="auth-layout__content">{children}</div></section></main>
}
