import { render, screen } from '@testing-library/react'
import { SocialLink } from './SocialLink'

it('expõe o provedor e o destino', () => {
  render(<SocialLink href="#github" iconSrc="/github.png" label="Github" />)
  expect(screen.getByRole('link', { name: 'Entrar com Github' })).toHaveAttribute('href', '#github')
})
