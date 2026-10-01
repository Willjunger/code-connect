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
