import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { getTags, listPosts } from '../../../posts/api'
import { testPost } from '../../../test/post'
import { FeedPage } from './FeedPage'

vi.mock('../../../posts/api', () => ({
  getTags: vi.fn(), listPosts: vi.fn(), assetUrl: () => null, setLike: vi.fn(),
}))

it('loads the public feed and sends search, tags and sort to the backend', async () => {
  vi.mocked(getTags).mockResolvedValue(['React'])
  vi.mocked(listPosts).mockResolvedValue({ items: [testPost], total: 1, page: 1, pageSize: 12 })
  const onRequireAuth = vi.fn()
  render(<FeedPage userId={null} onRequireAuth={onRequireAuth} />)
  expect(await screen.findByRole('heading', { name: 'React acessível' })).toBeInTheDocument()
  await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar posts' }), 'react')
  await userEvent.click(screen.getByRole('button', { name: 'React' }))
  await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
  await waitFor(() => expect(listPosts).toHaveBeenCalledWith(expect.objectContaining({ q: 'react', tag: ['React'], sort: 'popular' })))
  await userEvent.click(screen.getByRole('button', { name: 'Curtir post' }))
  expect(onRequireAuth).toHaveBeenCalledWith(`#post/${testPost.id}`)
})
