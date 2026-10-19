import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { SignupForm } from './SignupForm'

function renderForm(onSubmit = vi.fn()) {
  render(<SignupForm loginHref="#login" onSubmit={onSubmit} />)
  return onSubmit
}

describe('SignupForm', () => {
  it('renderiza os campos e o retorno ao login', () => {
    renderForm()

    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toHaveAttribute('autocomplete', 'name')
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password')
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
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
    await userEvent.click(screen.getByRole('button', { name: /Cadastrar/ }))

    expect(screen.getByText('Informe um email válido.')).toBeInTheDocument()
  })

  it('exige uma senha com ao menos oito caracteres não vazios', async () => {
    const onSubmit = renderForm()
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'curta')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(screen.getByText('Use ao menos 8 caracteres e um caractere não vazio.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('normaliza os dados e envia a preferência selecionada', async () => {
    const onSubmit = renderForm()
    await userEvent.type(screen.getByLabelText('Nome'), '  Ana Silva  ')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
    await userEvent.click(screen.getByLabelText('Lembrar-me'))
    await userEvent.click(screen.getByRole('button', { name: /Cadastrar/ }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Ana Silva',
      email: 'ana@example.com',
      password: 'segredo123',
      rememberMe: false,
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
