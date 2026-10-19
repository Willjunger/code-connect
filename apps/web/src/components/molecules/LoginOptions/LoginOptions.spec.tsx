import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { LoginOptions } from './LoginOptions'

it('renderiza e altera a preferência de sessão', async () => {
  const onRememberMeChange = vi.fn()
  render(<LoginOptions rememberMe onRememberMeChange={onRememberMeChange} />)

  const rememberMe = screen.getByLabelText('Lembrar-me')
  expect(rememberMe).toBeChecked()
  await userEvent.click(rememberMe)
  expect(onRememberMeChange).toHaveBeenCalledWith(false)
})
