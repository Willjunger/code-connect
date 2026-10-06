import { render, screen } from '@testing-library/react'
import { AuthBanner } from './AuthBanner'

it('renderiza as fontes responsivas e o texto alternativo', () => {
  const { container } = render(
    <AuthBanner
      sources={{
        desktop: { src: '/desktop.webp', width: 407, height: 636 },
        tablet: { src: '/tablet.webp', width: 528, height: 415 },
        mobile: { src: '/mobile.webp', width: 296, height: 360 },
      }}
      alt="Banner"
    />,
  )

  const image = screen.getByRole('img', { name: 'Banner' })
  expect(image).toHaveAttribute('src', '/desktop.webp')
  expect(image).toHaveAttribute('width', '407')
  expect(image).toHaveAttribute('height', '636')
  expect(image).toHaveAttribute('fetchpriority', 'high')
  expect(container.querySelector('source[media="(max-width: 680px)"]')).toHaveAttribute('srcset', '/mobile.webp')
  expect(container.querySelector('source[media="(max-width: 1050px)"]')).toHaveAttribute('srcset', '/tablet.webp')
})
