import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type TestInfo } from '@playwright/test'

const wcagLevelAaTags = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
]

const authPages = [
  {
    name: 'login',
    path: '/#login',
    heading: 'Login',
    submitButton: 'Login',
    validationAlertCount: 2,
  },
  {
    name: 'cadastro',
    path: '/#cadastro',
    heading: 'Cadastro',
    submitButton: 'Cadastrar',
    validationAlertCount: 3,
  },
]

type AxeResults = Awaited<ReturnType<AxeBuilder['analyze']>>

function formatViolations(results: AxeResults) {
  return results.violations
    .map((violation) => {
      const nodes = violation.nodes
        .map((node) => `  - ${JSON.stringify(node.target)}\n    ${node.failureSummary ?? ''}`)
        .join('\n')

      return [
        `[${violation.impact ?? 'impacto desconhecido'}] ${violation.id}: ${violation.help}`,
        violation.helpUrl,
        nodes,
      ].join('\n')
    })
    .join('\n\n')
}

async function expectWcagLevelAa(page: Page, testInfo: TestInfo, state: string) {
  const results = await new AxeBuilder({ page }).withTags(wcagLevelAaTags).analyze()

  await testInfo.attach(`axe-${state}`, {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  })

  expect(results.violations, formatViolations(results)).toEqual([])
}

test.describe('WCAG 2.2 nível AA', () => {
  for (const authPage of authPages) {
    test(`${authPage.name}: estado inicial`, async ({ page }, testInfo) => {
      await page.goto(authPage.path, { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('heading', { name: authPage.heading })).toBeVisible()

      await expectWcagLevelAa(page, testInfo, `${authPage.name}-inicial`)
    })

    test(`${authPage.name}: estado com erros de validação`, async ({ page }, testInfo) => {
      await page.goto(authPage.path, { waitUntil: 'domcontentloaded' })
      await page.getByRole('button', { name: authPage.submitButton, exact: true }).click()
      await expect(page.getByRole('alert')).toHaveCount(authPage.validationAlertCount)

      await expectWcagLevelAa(page, testInfo, `${authPage.name}-validacao`)
    })
  }
})
