import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { createUser, getMe, login } from './auth/api'
import { getTags, listPosts } from './posts/api'
import App from './App'

vi.mock('./auth/api', () => ({
  createUser: vi.fn(), login: vi.fn(), getMe: vi.fn(),
  hasStatus: (error: { status?: number }, status: number) => error?.status === status,
}))
vi.mock('./posts/api', async (original) => ({
  ...await original<typeof import('./posts/api')>(),
  listPosts: vi.fn(), getTags: vi.fn(), getProfile: vi.fn(), getPost: vi.fn(), getComments: vi.fn(),
}))

const user = { id: 'd9f72aca-66d5-41f8-9c16-6dd74a3aa06d', name: 'Ana Silva', email: 'ana@example.com' }
const tokenKey = 'code-connect-access-token'

function changeHash(hash: string) { act(() => { window.location.hash = hash; window.dispatchEvent(new Event('hashchange')) }) }
async function fillLogin() {
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura')
  await userEvent.click(screen.getByRole('button', { name: 'Login' }))
}

describe('App navigation and authentication', () => {
  beforeEach(() => {
    localStorage.clear(); sessionStorage.clear(); window.history.replaceState({}, '', '/')
    vi.resetAllMocks()
    vi.mocked(login).mockResolvedValue('jwt-token')
    vi.mocked(getMe).mockResolvedValue(user)
    vi.mocked(createUser).mockResolvedValue(user)
    vi.mocked(listPosts).mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 12 })
    vi.mocked(getTags).mockResolvedValue([])
  })

  it('shows the public feed and allows navigation to login and signup', async () => {
    render(<App />)
    expect(await screen.findByRole('button', { name: 'Recentes' })).toBeInTheDocument()
    changeHash('#login')
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    changeHash('#cadastro')
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
  })

  it('returns to the requested publish screen after login, then signs out to the feed', async () => {
    render(<App />)
    changeHash('#publicar')
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    await fillLogin()
    expect(login).toHaveBeenCalled()
    expect(getMe).toHaveBeenCalled()
    await waitFor(() => expect(window.location.hash).toBe('#publicar'))
    expect(await screen.findByRole('heading', { name: 'Novo projeto' })).toBeInTheDocument()
    expect(localStorage.getItem(tokenKey)).toBe('jwt-token')
    await userEvent.click(screen.getAllByRole('button', { name: 'Sair' })[0])
    expect(await screen.findByRole('button', { name: 'Recentes' })).toBeInTheDocument()
    expect(localStorage.getItem(tokenKey)).toBeNull()
  })

  it('keeps a non-remembered session only in the tab', async () => {
    window.location.hash = '#login'
    render(<App />)
    await userEvent.click(screen.getByLabelText('Lembrar-me'))
    await fillLogin()
    expect(await screen.findByRole('button', { name: 'Recentes' })).toBeInTheDocument()
    expect(sessionStorage.getItem(tokenKey)).toBe('jwt-token')
    expect(localStorage.getItem(tokenKey)).toBeNull()
  })

  it('signs up with the existing API shape and opens the feed', async () => {
    window.location.hash = '#cadastro'
    render(<App />)
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(await screen.findByRole('button', { name: 'Recentes' })).toBeInTheDocument()
    expect(createUser).toHaveBeenCalledWith({ name: 'Ana Silva', email: 'ana@example.com', password: 'senha-segura' })
  })

  it('restores a saved session without losing a public route and clears rejected tokens', async () => {
    localStorage.setItem(tokenKey, 'saved-token')
    window.location.hash = '#sobre'
    const view = render(<App />)
    expect(await screen.findByRole('heading', { name: 'Bem-Vindo ao CodeConnect!' })).toBeInTheDocument()
    expect(getMe).toHaveBeenCalledWith('saved-token')
    view.unmount()
    vi.mocked(getMe).mockRejectedValueOnce({ status: 401 })
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Bem-Vindo ao CodeConnect!' })).toBeInTheDocument()
    expect(localStorage.getItem(tokenKey)).toBeNull()
  })

  it('shows an error for invalid credentials', async () => {
    vi.mocked(login).mockRejectedValueOnce({ status: 401 })
    window.location.hash = '#login'
    render(<App />)
    await fillLogin()
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha incorretos.')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Login' })).toBeEnabled())
  })
})
