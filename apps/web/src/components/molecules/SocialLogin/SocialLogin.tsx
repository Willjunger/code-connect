import { Divider } from '../../atoms/Divider/Divider'
import { SocialLink } from '../../atoms/SocialLink/SocialLink'

export type SocialProvider = {
  label: string
  href: string
  iconSrc: string
  iconWidth: number
  iconHeight: number
}

type SocialLoginProps = {
  providers: SocialProvider[]
  ariaLabel?: string
}

export function SocialLogin({ providers, ariaLabel = 'Outras opções de login' }: SocialLoginProps) {
  return (
    <section className="grid w-full gap-2" aria-label={ariaLabel}>
      <Divider>ou entre com outras contas</Divider>
      <div className="flex items-start justify-center gap-6">
        {providers.map((provider) => <SocialLink key={provider.label} {...provider} />)}
      </div>
    </section>
  )
}
