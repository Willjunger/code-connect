import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './Button.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }

export function Button({ children, className = '', ...props }: ButtonProps) {
  return <button className={`button ${className}`.trim()} {...props}>{children}<span aria-hidden="true" className="button__arrow">→</span></button>
}
