import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { PasswordField } from './PasswordField'

it('alterna a visibilidade e comunica mudanças', async () => {
  const onChange = vi.fn()
  render(<PasswordField value="segredo" onChange={onChange} />)
  await userEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }))
  expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text')
  await userEvent.type(screen.getByLabelText('Senha'), 'a')
  expect(onChange).toHaveBeenCalled()
})
