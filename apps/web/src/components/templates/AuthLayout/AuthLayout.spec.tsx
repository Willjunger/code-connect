import { render, screen } from '@testing-library/react'
import { AuthLayout } from './AuthLayout'

describe('AuthLayout', () => {
  it('renderiza banner e conteúdo reutilizável', () => {
    render(<AuthLayout bannerSrc="/banner.png" bannerAlt="Banner de acesso"><p>Conteúdo</p></AuthLayout>)
    expect(screen.getByRole('img', { name: 'Banner de acesso' })).toHaveAttribute('src', '/banner.png')
    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
  })
})
