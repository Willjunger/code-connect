import type { ReactNode } from 'react'
import { AuthBanner, type AuthBannerSources } from '../../organisms/AuthBanner/AuthBanner'

type AuthLayoutProps = {
  bannerSources: AuthBannerSources
  bannerAlt: string
  ariaLabel: string
  children: ReactNode
}

export function AuthLayout({ bannerSources, bannerAlt, ariaLabel, children }: AuthLayoutProps) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-canvas px-6 pt-16 pb-[184px] max-[1050px]:items-start max-[1050px]:px-[60px] max-[1050px]:pt-20 max-[1050px]:pb-[42px] max-[680px]:px-4 max-[680px]:pt-14 max-[680px]:pb-[82px]">
      <div
        className="absolute -top-[7px] left-[7.4%] h-[486px] w-[407px] bg-[url('/Símbolo.png')] bg-contain bg-center bg-no-repeat opacity-30 max-[1050px]:top-0 max-[1050px]:left-0 max-[1050px]:h-[343px] max-[1050px]:w-72 max-[680px]:h-[92px] max-[680px]:w-[77px]"
        aria-hidden="true"
      />
      <div
        className="absolute right-[7.4%] bottom-0 h-[486px] w-[407px] bg-[url('/Símbolo.png')] bg-contain bg-center bg-no-repeat opacity-30 max-[1050px]:right-0 max-[1050px]:bottom-14 max-[1050px]:h-[343px] max-[1050px]:w-72 max-[680px]:bottom-0 max-[680px]:h-[92px] max-[680px]:w-[77px]"
        aria-hidden="true"
      />
      <section
        className="relative z-10 flex w-full max-w-[996px] items-center justify-between rounded-[32px] border border-canvas bg-surface px-[78px] py-14 max-[1050px]:max-w-[648px] max-[1050px]:flex-col max-[1050px]:items-stretch max-[1050px]:gap-8 max-[1050px]:px-[60px] max-[680px]:max-w-[328px] max-[680px]:rounded-2xl max-[680px]:px-4 max-[680px]:py-8"
        aria-label={ariaLabel}
      >
        <AuthBanner sources={bannerSources} alt={bannerAlt} />
        <div className="flex w-[410px] justify-center max-[1050px]:w-full">{children}</div>
      </section>
    </main>
  )
}
