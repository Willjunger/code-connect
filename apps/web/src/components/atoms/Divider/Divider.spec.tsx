import { render, screen } from '@testing-library/react'
import { Divider } from './Divider'

it('renderiza o texto do divisor', () => {
  render(<Divider>ou continue</Divider>)
  expect(screen.getByText('ou continue')).toBeInTheDocument()
})
