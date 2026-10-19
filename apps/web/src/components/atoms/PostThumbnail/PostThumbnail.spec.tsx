import { fireEvent, render, screen } from '@testing-library/react'
import { PostThumbnail } from './PostThumbnail'

it('shows a placeholder when the image is missing or fails', () => {
  const view = render(<PostThumbnail src={null} title="Meu post" />)
  expect(screen.getByRole('img', { name: 'Sem imagem de capa para Meu post' })).toBeInTheDocument()
  view.rerender(<PostThumbnail src="/uploads/missing.png" title="Meu post" />)
  fireEvent.error(screen.getByRole('img', { name: 'Imagem de capa: Meu post' }))
  expect(screen.getByRole('img', { name: 'Sem imagem de capa para Meu post' })).toBeInTheDocument()
  view.rerender(<PostThumbnail src="/uploads/other.png" title="Outro post" size="detail" />)
  expect(screen.getByRole('img', { name: 'Imagem de capa: Outro post' })).toBeInTheDocument()
})
