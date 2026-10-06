import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }

export function Button({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`flex min-h-[51px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-accent px-4 py-3 text-lg leading-normal font-semibold text-accent-foreground transition-[background-color,transform] duration-150 enabled:hover:bg-accent-hover enabled:active:translate-y-px focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()}
      {...props}
    >
      {children}
      <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" focusable="false">
        <path d="m12 4-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8Z" />
      </svg>
    </button>
  )
}
