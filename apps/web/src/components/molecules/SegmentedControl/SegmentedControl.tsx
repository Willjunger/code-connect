import { cva } from 'class-variance-authority'

const optionVariants = cva('text-lg hover:text-accent focus-visible:outline-2 focus-visible:outline-accent', {
  variants: {
    selected: { true: 'font-semibold text-accent underline', false: 'text-muted' },
  },
  defaultVariants: { selected: false },
})

type Option<T extends string> = { value: T; label: string }
type Props<T extends string> = {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  return <div role="group" aria-label={label} className="flex justify-center gap-6">
    {options.map((option) => <button
      key={option.value}
      type="button"
      aria-pressed={value === option.value}
      onClick={() => onChange(option.value)}
      className={optionVariants({ selected: value === option.value })}
    >{option.label}</button>)}
  </div>
}
