import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-semibold transition-[background-color,transform] duration-150 enabled:active:translate-y-px focus-visible:outline-[3px] focus-visible:outline-offset-[3px] disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'border-transparent bg-accent text-accent-foreground enabled:hover:bg-accent-hover focus-visible:outline-white',
        outline: 'border-accent bg-transparent text-accent enabled:hover:bg-accent enabled:hover:text-accent-foreground focus-visible:outline-accent',
      },
      size: {
        default: 'min-h-[51px] px-4 py-3 text-lg leading-normal',
        compact: 'px-4 py-2 text-sm',
      },
      width: {
        full: 'w-full',
        auto: 'w-auto',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default', width: 'full' },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & {
  children: ReactNode
  showArrow?: boolean
}

export function Button({ children, className, variant, size, width, showArrow = true, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, width, className })}
      {...props}
    >
      {children}
      {showArrow && <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" focusable="false">
        <path d="m12 4-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8Z" />
      </svg>}
    </button>
  )
}
