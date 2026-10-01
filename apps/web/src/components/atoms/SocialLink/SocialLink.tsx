import './SocialLink.css'

type SocialLinkProps = { href: string; iconSrc: string; label: string }

export function SocialLink({ href, iconSrc, label }: SocialLinkProps) {
  return <a className="social-link" href={href} aria-label={`Entrar com ${label}`}><img src={iconSrc} alt="" aria-hidden="true" /><span>{label}</span></a>
}
