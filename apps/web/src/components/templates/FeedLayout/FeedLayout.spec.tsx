import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { FeedLayout } from './FeedLayout'

it('switches the session action and gates publication', async () => {
  const onLogout = vi.fn(); const onRequireAuth = vi.fn()
  const view = render(<FeedLayout user={null} active="feed" onLogout={onLogout} onRequireAuth={onRequireAuth}><p>Conteúdo</p></FeedLayout>)
  expect(screen.getAllByRole('link', { name: 'Login' })).toHaveLength(2)
  await userEvent.click(screen.getAllByRole('button', { name: 'Publicar' })[0])
  expect(onRequireAuth).toHaveBeenCalledWith('#publicar')
  view.rerender(<FeedLayout user={{ id: '1', name: 'Ana', email: 'ana@example.com' }} active="feed" onLogout={onLogout} onRequireAuth={onRequireAuth}><p>Conteúdo</p></FeedLayout>)
  await userEvent.click(screen.getAllByRole('button', { name: 'Sair' })[0])
  expect(onLogout).toHaveBeenCalledOnce()
})
