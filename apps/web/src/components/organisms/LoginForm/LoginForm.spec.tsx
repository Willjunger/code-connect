import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { LoginForm } from './LoginForm'

const providers = [{ label: 'Github', href: '#github', iconSrc: '/Github.png' }, { label: 'Google', href: '#google', iconSrc: '/Google.png' }]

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
    expect(onSubmit).toHaveBeenCalledWith({ identity: 'usuario123', password: 'segredo' })
    expect(screen.getByRole('status')).toHaveTextContent('Dados validados com sucesso.')
  })

  it('permite mostrar a senha e marcar a preferência', async () => {
    renderForm()
    const password = screen.getByLabelText('Senha')
    expect(password).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(password).toHaveAttribute('type', 'text')
    const remember = screen.getByLabelText('Lembrar-me')
    await userEvent.click(remember)
    expect(remember).toBeChecked()
  })
})
