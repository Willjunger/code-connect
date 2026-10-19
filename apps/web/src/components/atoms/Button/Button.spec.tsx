import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Button } from './Button'

it('aciona o botão pelo nome acessível', async () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Continuar</Button>)
  await userEvent.click(screen.getByRole('button', { name: /Continuar/ }))
  expect(onClick).toHaveBeenCalledOnce()
})

it('aplica a variante secundária sem ícone e mantém o tipo seguro', () => {
  render(<Button variant="outline" size="compact" width="auto" showArrow={false}>Cancelar</Button>)
  const button = screen.getByRole('button', { name: 'Cancelar' })
  expect(button).toHaveAttribute('type', 'button')
  expect(button).toHaveClass('border-accent', 'w-auto', 'text-sm')
  expect(button.querySelector('svg')).not.toBeInTheDocument()
})
