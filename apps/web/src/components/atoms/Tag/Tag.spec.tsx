import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Tag } from './Tag'

it('distingue tag informativa e filtro selecionável', async () => {
  const onClick = vi.fn()
  const view = render(<Tag label="React" />)
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  view.rerender(<Tag label="React" kind="filter" selected onClick={onClick} />)
  const filter = screen.getByRole('button', { name: 'React' })
  expect(filter).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(filter)
  expect(onClick).toHaveBeenCalledOnce()
})

it('identifica a remoção pelo nome da tag', () => {
  render(<Tag label="React" kind="removable" onClick={() => undefined} />)
  expect(screen.getByRole('button', { name: 'Remover tag React' })).toBeInTheDocument()
})
