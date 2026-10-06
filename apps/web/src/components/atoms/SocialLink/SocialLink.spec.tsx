import { render, screen } from '@testing-library/react'
import { SocialLink } from './SocialLink'

it('expõe o provedor e o destino', () => {
  render(
    <SocialLink
      href="#github"
      iconSrc="/github.png"
      iconWidth={33}
      iconHeight={32}
      label="Github"
    />,
  )

  expect(screen.getByRole('link', { name: 'Entrar com Github' })).toHaveAttribute('href', '#github')
  expect(document.querySelector('img')).toHaveAttribute('width', '33')
  expect(document.querySelector('img')).toHaveAttribute('height', '32')
})
