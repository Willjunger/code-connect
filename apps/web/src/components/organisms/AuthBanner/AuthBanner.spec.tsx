import { render, screen } from '@testing-library/react'
import { AuthBanner } from './AuthBanner'

it('renderiza a imagem com texto alternativo', () => {
  render(<AuthBanner src="/banner.png" alt="Banner" />)
  expect(screen.getByRole('img', { name: 'Banner' })).toHaveAttribute('src', '/banner.png')
})
