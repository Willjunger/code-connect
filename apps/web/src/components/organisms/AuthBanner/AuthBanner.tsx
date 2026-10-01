import './AuthBanner.css'

type AuthBannerProps = { src: string; alt: string }

export function AuthBanner({ src, alt }: AuthBannerProps) {
  return <img className="auth-banner" src={src} alt={alt} />
}
