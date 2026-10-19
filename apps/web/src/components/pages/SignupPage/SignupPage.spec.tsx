import { render, screen } from '@testing-library/react'
import { SignupPage } from './SignupPage'

describe('SignupPage', () => {
  it('combina o layout e a configuração de cadastro', () => {
    render(<SignupPage />)

    expect(screen.getByRole('region', { name: 'Cadastro na plataforma' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Pessoa usando a plataforma Code Connect durante o cadastro' })).toHaveAttribute('src', '/auth-signup-desktop.webp')
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Gmail|Github/ })).not.toBeInTheDocument()
  })
})
