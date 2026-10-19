import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { HomePage } from './HomePage'

it('mostra o perfil e permite sair', async () => {
  const onLogout = vi.fn()
  render(<HomePage user={{ id: '1', name: 'Ana Silva', email: 'ana@example.com' }} onLogout={onLogout} />)
  expect(screen.getByRole('region', { name: 'Área autenticada' })).toHaveTextContent('ana@example.com')
  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(onLogout).toHaveBeenCalledOnce()
})
