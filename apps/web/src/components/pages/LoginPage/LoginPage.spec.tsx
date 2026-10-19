import { render, screen } from '@testing-library/react'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('combina o layout e a configuração de login', () => {
    render(<LoginPage />)
    expect(screen.getByRole('region', { name: 'Acesso à plataforma' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Pessoa usando a plataforma Code Connect' })).toHaveAttribute('src', '/auth-login-desktop.webp')
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Gmail|Github|Esqueci a senha/ })).not.toBeInTheDocument()
  })
})
