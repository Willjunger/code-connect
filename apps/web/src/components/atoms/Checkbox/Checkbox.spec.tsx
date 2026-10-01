import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from './Checkbox'

it('pode ser marcado pelo label', async () => {
  render(<Checkbox id="choice" label="Escolha" />)
  const checkbox = screen.getByLabelText('Escolha')
  await userEvent.click(checkbox)
  expect(checkbox).toBeChecked()
})
