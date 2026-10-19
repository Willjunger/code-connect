import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { testPost } from '../../../test/post'
import { PostCard } from './PostCard'

it('renders a post and delegates liking', async () => {
  const onLike = vi.fn()
  render(<PostCard post={testPost} onLike={onLike} />)
  expect(screen.getByRole('heading', { name: testPost.title })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '@julio' })).toHaveAttribute('href', `#perfil/${testPost.authorId}`)
  await userEvent.click(screen.getByRole('button', { name: 'Curtir post' }))
  expect(onLike).toHaveBeenCalledWith(testPost)
})

it('uses a single page heading in detail and does not link the image to itself', () => {
  render(<PostCard post={testPost} detail onLike={() => undefined} />)
  expect(screen.getByRole('heading', { level: 1, name: testPost.title })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: `Abrir ${testPost.title}` })).not.toBeInTheDocument()
  expect(screen.getByRole('list', { name: 'Tags' })).toBeInTheDocument()
})
