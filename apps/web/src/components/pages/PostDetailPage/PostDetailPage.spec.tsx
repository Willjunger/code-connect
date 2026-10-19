import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { createComment, getComments, getPost } from '../../../posts/api'
import { testPost } from '../../../test/post'
import { PostDetailPage } from './PostDetailPage'

vi.mock('../../../posts/api', () => ({
  getPost: vi.fn(), getComments: vi.fn(), createComment: vi.fn(), setLike: vi.fn(), assetUrl: () => null,
}))

it('shows code and publishes a one-level reply', async () => {
  const root = { id: 'c1', postId: testPost.id, parentId: null, body: 'Gostei!', createdAt: '', authorId: 'u1', authorName: 'Márcia', authorHandle: 'marcia', authorAvatarUrl: null }
  vi.mocked(getPost).mockResolvedValue(testPost)
  vi.mocked(getComments).mockResolvedValue([root])
  vi.mocked(createComment).mockResolvedValue({ ...root, id: 'c2', parentId: 'c1', body: 'Obrigado!' })
  render(<PostDetailPage id={testPost.id} userId="u2" onRequireAuth={vi.fn()} />)
  expect(await screen.findByRole('heading', { name: 'React acessível' })).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Código' })).toHaveTextContent('const x = 1')
  expect(screen.getByRole('list', { name: 'Comentários do post' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Responder' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Sua resposta' }), 'Obrigado!')
  await userEvent.click(screen.getByRole('button', { name: 'Publicar comentário' }))
  expect(createComment).toHaveBeenCalledWith(testPost.id, 'Obrigado!', 'c1')
  expect(await screen.findByText(/Obrigado!/)).toBeInTheDocument()
  expect(screen.getByRole('list', { name: 'Respostas a @marcia' })).toBeInTheDocument()
})
