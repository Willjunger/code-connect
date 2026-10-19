import { cva } from 'class-variance-authority'

type AuthSwitchLinkProps = {
  prompt: string
  linkLabel: string
  href: string
  icon: 'assignment' | 'login'
  layout: 'inline' | 'stacked'
}

const switchVariants = cva('flex w-full text-foreground', {
  variants: {
    layout: {
      stacked: 'flex-col items-center gap-2 text-center',
      inline: 'items-center gap-2 max-[680px]:flex-col max-[680px]:items-start max-[680px]:gap-1',
    },
  },
})

const promptVariants = cva('leading-normal', {
  variants: { layout: { stacked: 'text-sm', inline: 'text-lg' } },
})

const iconPaths = {
  assignment: 'M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2Zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1Zm2 14H7v-2h7v2Zm3-4H7v-2h10v2Zm0-4H7V7h10v2Z',
  login: 'm11 7-1.4 1.4 2.6 2.6H2v2h10.2l-2.6 2.6L11 17l5-5-5-5Zm7 12h-8v2h8c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-8v2h8v14Z',
} as const

export function AuthSwitchLink({ prompt, linkLabel, href, icon, layout }: AuthSwitchLinkProps) {
  return (
    <div className={switchVariants({ layout })}>
      <span className={promptVariants({ layout })}>{prompt}</span>
      <a
        className="inline-flex items-center gap-3 whitespace-nowrap text-lg leading-normal text-accent no-underline hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent"
        href={href}
      >
        <span>{linkLabel}</span>
        <svg aria-hidden="true" className="size-6 shrink-0" viewBox="0 0 24 24" fill="currentColor" focusable="false">
          <path d={iconPaths[icon]} />
        </svg>
      </a>
    </div>
  )
}
