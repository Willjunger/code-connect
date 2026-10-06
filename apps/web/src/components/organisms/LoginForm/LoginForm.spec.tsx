import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { LoginForm } from './LoginForm'

const providers = [
  { label: 'Github', href: '#github', iconSrc: '/Github.png', iconWidth: 33, iconHeight: 32 },
  { label: 'Google', href: '#google', iconSrc: '/Google.png', iconWidth: 28, iconHeight: 28 },
]

function renderForm(onSubmit = vi.fn()) {
  render(<LoginForm forgotPasswordHref="#forgot" signupHref="#signup" socialProviders={providers} onSubmit={onSubmit} />)
  return onSubmit
}

describe('LoginForm', () => {
  it('renderiza os controles e links principais', () => {
    renderForm()
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email ou usuário')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entrar com Github' })).toHaveAttribute('href', '#github')
  })

  it('exibe erros ao enviar os campos vazios', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: /Login/ }))
    expect(screen.getByText('Informe seu email ou usuário.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
  })

  it('envia credenciais válidas', async () => {
    const onSubmit = renderForm()
    await userEvent.type(screen.getByLabelText('Email ou usuário'), 'usuario123')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
    await userEvent.click(screen.getByRole('button', { name: /Login/ }))
    expect(onSubmit).toHaveBeenCalledWith({ identity: 'usuario123', password: 'segredo', rememberMe: true })
    expect(screen.getByRole('status')).toHaveTextContent('Dados validados com sucesso.')
  })

  it('inicia a preferência marcada e permite desmarcá-la', async () => {
    renderForm()
    const remember = screen.getByLabelText('Lembrar-me')
    expect(remember).toBeChecked()
    await userEvent.click(remember)
    expect(remember).not.toBeChecked()
  })
})
