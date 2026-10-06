import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { SignupForm } from './SignupForm'

const providers = [
  { label: 'Github', href: '#github', iconSrc: '/Github.png', iconWidth: 33, iconHeight: 32 },
  { label: 'Gmail', href: '#google', iconSrc: '/Google.png', iconWidth: 28, iconHeight: 28 },
]

function renderForm(onSubmit = vi.fn()) {
  render(<SignupForm loginHref="#login" socialProviders={providers} onSubmit={onSubmit} />)
  return onSubmit
}

describe('SignupForm', () => {
  it('renderiza os campos, opções sociais e retorno ao login', () => {
    renderForm()

    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toHaveAttribute('autocomplete', 'name')
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password')
    expect(screen.getByRole('region', { name: 'Outras opções de cadastro' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '#login')
  })

  it('exibe erros ao enviar os campos vazios', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: /Cadastrar/ }))

    expect(screen.getByText('Informe seu nome completo.')).toBeInTheDocument()
    expect(screen.getByText('Informe seu email.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
  })

  it('rejeita email com sintaxe inválida', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
    await userEvent.type(screen.getByLabelText('Email'), 'email-invalido')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
    await userEvent.click(screen.getByRole('button', { name: /Cadastrar/ }))

    expect(screen.getByText('Informe um email válido.')).toBeInTheDocument()
  })

  it('normaliza os dados e envia a preferência selecionada', async () => {
    const onSubmit = renderForm()
    await userEvent.type(screen.getByLabelText('Nome'), '  Ana Silva  ')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
    await userEvent.click(screen.getByLabelText('Lembrar-me'))
    await userEvent.click(screen.getByRole('button', { name: /Cadastrar/ }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Ana Silva',
      email: 'ana@example.com',
      password: 'segredo',
      rememberMe: false,
    })
    expect(screen.getByRole('status')).toHaveTextContent('Dados de cadastro validados com sucesso.')
  })
})
