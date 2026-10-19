import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { LoginForm } from './LoginForm'

function renderForm(onSubmit = vi.fn()) {
  render(<LoginForm signupHref="#signup" onSubmit={onSubmit} />)
  return onSubmit
}

describe('LoginForm', () => {
  it('renderiza os controles e links principais', () => {
    renderForm()
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute('href', '#signup')
  })

  it('exibe erros ao enviar os campos vazios', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: /Login/ }))
    expect(screen.getByText('Informe seu email.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
  })

  it('envia credenciais válidas', async () => {
    const onSubmit = renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'ANA@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
    await userEvent.click(screen.getByRole('button', { name: /Login/ }))
    expect(onSubmit).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'segredo', rememberMe: true })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('inicia a preferência marcada e permite desmarcá-la', async () => {
    renderForm()
    const remember = screen.getByLabelText('Lembrar-me')
    expect(remember).toBeChecked()
    await userEvent.click(remember)
    expect(remember).not.toBeChecked()
  })
})
