import { render, screen } from '@testing-library/react'
import { AuthSwitchLink } from './AuthSwitchLink'

it('renderiza a chamada e o destino de alternância', () => {
  render(
    <AuthSwitchLink
      prompt="Já tem conta?"
      linkLabel="Faça seu login!"
      href="#login"
      icon="login"
      layout="inline"
    />,
  )

  expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '#login')
})
