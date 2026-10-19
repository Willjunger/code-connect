import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { getProfile, listPosts } from '../../../posts/api'
import { testPost } from '../../../test/post'
import { ProfilePage } from './ProfilePage'

vi.mock('../../../posts/api', () => ({ getProfile: vi.fn(), listPosts: vi.fn(), assetUrl: () => null, setLike: vi.fn() }))

it('shows public profile and switches between own and liked posts', async () => {
  vi.mocked(getProfile).mockResolvedValue({ id: 'u1', name: 'Júlio', handle: 'julio', avatarUrl: null, bio: 'Bio', postCount: 1 })
  vi.mocked(listPosts).mockResolvedValue({ items: [testPost], total: 1, page: 1, pageSize: 12 })
  render(<ProfilePage id="u1" userId={null} onRequireAuth={vi.fn()} />)
  expect(await screen.findByRole('heading', { name: 'Júlio' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Aprovados' }))
  await waitFor(() => expect(listPosts).toHaveBeenCalledWith({ likedBy: 'u1', page: 1 }))
})
