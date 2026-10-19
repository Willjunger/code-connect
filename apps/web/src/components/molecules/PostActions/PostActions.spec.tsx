import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { PostActions } from './PostActions'

it('exposes likes and comment navigation with accessible actions', async () => {
  const onLike = vi.fn(); const onShare = vi.fn()
  render(<PostActions id="post-1" likeCount={2} commentCount={3} liked={false} onLike={onLike} onShare={onShare} />)
  await userEvent.click(screen.getByRole('button', { name: 'Curtir post' }))
  await userEvent.click(screen.getByRole('button', { name: 'Compartilhar post' }))
  expect(onLike).toHaveBeenCalledOnce(); expect(onShare).toHaveBeenCalledOnce()
  expect(screen.getByRole('link', { name: 'Ver 3 comentários' })).toHaveAttribute('href', '#post/post-1')
})

it('uses a button to reach comments already visible on the detail page', async () => {
  const onComments = vi.fn()
  render(<PostActions id="post-1" likeCount={2} commentCount={3} liked onLike={() => undefined} onShare={() => undefined} onComments={onComments} />)
  expect(screen.getByRole('button', { name: 'Remover curtida' })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(screen.getByRole('button', { name: 'Ver 3 comentários' }))
  expect(onComments).toHaveBeenCalledOnce()
})
