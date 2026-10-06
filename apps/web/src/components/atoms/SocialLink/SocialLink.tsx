type SocialLinkProps = {
  href: string
  iconSrc: string
  iconWidth: number
  iconHeight: number
  label: string
}

export function SocialLink({ href, iconSrc, iconWidth, iconHeight, label }: SocialLinkProps) {
  return (
    <a
      className="group grid min-w-12 justify-items-center gap-1 text-xs leading-normal text-foreground no-underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      href={href}
      aria-label={`Entrar com ${label}`}
    >
      <img
        className="block h-auto w-auto object-contain transition-transform duration-150 group-hover:-translate-y-0.5"
        src={iconSrc}
        width={iconWidth}
        height={iconHeight}
        alt=""
        aria-hidden="true"
      />
      <span>{label}</span>
    </a>
  )
}
