import { act, render, screen } from '@testing-library/react'
import App from './App'

function changeHash(hash: string) {
  act(() => {
    window.location.hash = hash
    window.dispatchEvent(new Event('hashchange'))
  })
}

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
  })

  it('abre o login quando não há rota no hash', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })

  it('aceita acesso direto ao cadastro', () => {
    window.location.hash = '#cadastro'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
  })

  it('alterna apenas entre hashes de autenticação conhecidos', () => {
    render(<App />)

    changeHash('#cadastro')
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()

    changeHash('#github')
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()

    changeHash('#login')
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })
})
