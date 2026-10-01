import { Divider } from '../../atoms/Divider/Divider'
import { SocialLink } from '../../atoms/SocialLink/SocialLink'
import './SocialLogin.css'

export type SocialProvider = { label: string; href: string; iconSrc: string }

export function SocialLogin({ providers }: { providers: SocialProvider[] }) {
  return <section className="social-login" aria-label="Outras opções de login"><Divider>ou entre com outras contas</Divider><div className="social-login__providers">{providers.map((provider) => <SocialLink key={provider.label} {...provider} />)}</div></section>
}
