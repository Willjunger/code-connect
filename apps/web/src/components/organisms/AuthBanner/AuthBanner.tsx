type AuthBannerSource = {
  src: string
  width: number
  height: number
}

export type AuthBannerSources = {
  desktop: AuthBannerSource
  tablet: AuthBannerSource
  mobile: AuthBannerSource
}

type AuthBannerProps = { sources: AuthBannerSources; alt: string }

export function AuthBanner({ sources, alt }: AuthBannerProps) {
  return (
    <picture className="block w-[407px] shrink-0 leading-none max-[1050px]:w-full">
      <source
        media="(max-width: 680px)"
        srcSet={sources.mobile.src}
        width={sources.mobile.width}
        height={sources.mobile.height}
        type="image/webp"
      />
      <source
        media="(max-width: 1050px)"
        srcSet={sources.tablet.src}
        width={sources.tablet.width}
        height={sources.tablet.height}
        type="image/webp"
      />
      <img
        className="mx-auto block h-auto w-auto max-w-full"
        src={sources.desktop.src}
        width={sources.desktop.width}
        height={sources.desktop.height}
        alt={alt}
        fetchPriority="high"
        loading="eager"
      />
    </picture>
  )
}
