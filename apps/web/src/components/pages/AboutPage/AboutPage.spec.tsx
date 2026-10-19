import { render, screen } from '@testing-library/react'
import { AboutPage } from './AboutPage'

it('renders the about content and descriptive imagery', () => {
  render(<AboutPage />)
  expect(screen.getByRole('heading', { name: 'Bem-Vindo ao CodeConnect!' })).toBeInTheDocument()
  expect(screen.getAllByRole('img')).toHaveLength(2)
})
