import { render, screen } from '@testing-library/react'
import { SocialLogin } from './SocialLogin'

it('renderiza os provedores configurados', () => {
  render(
    <SocialLogin
      providers={[{
        label: 'Google',
        href: '#google',
        iconSrc: '/google.png',
        iconWidth: 28,
        iconHeight: 28,
      }]}
    />,
  )

  expect(screen.getByRole('region', { name: 'Outras opções de login' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Entrar com Google' })).toBeInTheDocument()
})
