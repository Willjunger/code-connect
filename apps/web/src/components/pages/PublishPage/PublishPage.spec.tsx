import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { createPost } from '../../../posts/api'
import { testPost } from '../../../test/post'
import { PublishPage } from './PublishPage'

vi.mock('../../../posts/api', () => ({ createPost: vi.fn() }))

it('submits a project with optional code and tags', async () => {
  vi.mocked(createPost).mockResolvedValue(testPost)
  const onPublished = vi.fn()
  render(<PublishPage onPublished={onPublished} />)
  await userEvent.type(screen.getByRole('textbox', { name: 'Nome do projeto' }), 'Meu projeto')
  await userEvent.type(screen.getByRole('textbox', { name: 'Descrição' }), 'Uma descrição')
  await userEvent.type(screen.getByRole('textbox', { name: 'Código (opcional)' }), 'const x = 1')
  await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), 'React{Enter}')
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
  expect(createPost).toHaveBeenCalledWith(expect.objectContaining({ title: 'Meu projeto', tags: ['React'], code: 'const x = 1' }))
  expect(onPublished).toHaveBeenCalledWith(testPost.id)
}, 10000)
