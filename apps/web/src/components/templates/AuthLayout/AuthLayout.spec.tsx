import { render, screen } from '@testing-library/react'
import { AuthLayout } from './AuthLayout'

describe('AuthLayout', () => {
  it('renderiza banner e conteúdo reutilizável', () => {
    render(
      <AuthLayout
        bannerSources={{
          desktop: { src: '/banner.webp', width: 407, height: 636 },
          tablet: { src: '/banner-tablet.webp', width: 528, height: 415 },
          mobile: { src: '/banner-mobile.webp', width: 296, height: 360 },
        }}
        bannerAlt="Banner de acesso"
        ariaLabel="Autenticação"
      >
        <p>Conteúdo</p>
      </AuthLayout>,
    )

    expect(screen.getByRole('region', { name: 'Autenticação' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Banner de acesso' })).toHaveAttribute('src', '/banner.webp')
    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
  })
})
