import { render, screen } from '@testing-library/react'
import { FormField } from './FormField'

it('associa label, campo e mensagem de erro', () => {
  render(<FormField id="email" label="Email" error="Email inválido" />)
  expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByRole('alert')).toHaveTextContent('Email inválido')
})
