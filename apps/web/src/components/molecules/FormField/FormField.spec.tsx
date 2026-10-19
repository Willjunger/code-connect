import { render, screen } from '@testing-library/react'
import { FormField } from './FormField'

it('associa label, campo e mensagem de erro', () => {
  render(<><p id="email-hint">Use seu email principal</p><FormField id="email" label="Email" error="Email inválido" aria-describedby="email-hint" /></>)
  expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText('Email')).toHaveAttribute('aria-describedby', 'email-hint email-error')
  expect(screen.getByRole('alert')).toHaveTextContent('Email inválido')
})
