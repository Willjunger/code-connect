import { render, screen } from '@testing-library/react'
import { LoginOptions } from './LoginOptions'

it('renderiza a preferência e recuperação de senha', () => {
  render(<LoginOptions forgotPasswordHref="#forgot" />)
  expect(screen.getByLabelText('Lembrar-me')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toHaveAttribute('href', '#forgot')
})
