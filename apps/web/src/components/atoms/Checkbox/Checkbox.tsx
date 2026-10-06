import type { InputHTMLAttributes } from 'react'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string }

export function Checkbox({ id, label, ...props }: CheckboxProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm leading-normal text-muted">
      <input className="peer sr-only" id={id} type="checkbox" aria-label={label} {...props} />
      <span
        className="grid size-6 shrink-0 place-items-center rounded border-2 border-muted text-transparent peer-checked:text-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
        aria-hidden="true"
      >
        <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" focusable="false">
          <path d="m9 16.17-4.17-4.17-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z" />
        </svg>
      </span>
      <span>{label}</span>
    </label>
  )
}
