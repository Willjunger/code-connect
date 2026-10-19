import { cva } from 'class-variance-authority'

const tagVariants = cva('rounded px-2 py-1 text-sm', {
  variants: {
    kind: {
      display: 'bg-canvas text-soft',
      filter: 'bg-soft text-surface hover:bg-accent focus-visible:outline-2 focus-visible:outline-accent',
      removable: 'bg-soft text-surface hover:bg-accent focus-visible:outline-2 focus-visible:outline-accent',
    },
    selected: { true: 'bg-muted text-surface', false: '' },
  },
  defaultVariants: { kind: 'display', selected: false },
})

type Props =
  | { label: string; kind?: 'display' }
  | { label: string; kind: 'filter'; selected: boolean; onClick: () => void }
  | { label: string; kind: 'removable'; onClick: () => void }

export function Tag(props: Props) {
  if (props.kind === 'filter') return (
    <button type="button" aria-pressed={props.selected} onClick={props.onClick} className={tagVariants({ kind: 'filter', selected: props.selected })}>
      {props.label}{props.selected && <span aria-hidden="true"> ×</span>}
    </button>
  )
  if (props.kind === 'removable') return (
    <button type="button" aria-label={`Remover tag ${props.label}`} onClick={props.onClick} className={tagVariants({ kind: 'removable' })}>
      {props.label} <span aria-hidden="true">×</span>
    </button>
  )
  return <span className={tagVariants({ kind: 'display' })}>{props.label}</span>
}
