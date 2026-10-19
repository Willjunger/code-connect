import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { testPost } from '../../src/test/post'

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']
const comment = {
  id: '30000000-0000-4000-8000-000000000001',
  postId: testPost.id,
  parentId: null,
  body: 'Gostei do projeto!',
  createdAt: '2026-10-19T00:00:00Z',
  authorId: testPost.authorId,
  authorName: 'Júlio',
  authorHandle: 'julio',
  authorAvatarUrl: null,
}
const profile = { id: testPost.authorId, name: 'Júlio', email: 'julio@example.com', handle: 'julio', avatarUrl: null, bio: 'Compartilhando projetos.', postCount: 1 }

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(tags).analyze()
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])
}

test.beforeEach(async ({ page }) => {
  await page.route('http://localhost:3000/**', async (route) => {
    const { pathname } = new URL(route.request().url())
    const body = pathname === '/tags' ? ['React']
      : pathname === '/posts' ? { items: [testPost], total: 1, page: 1, pageSize: 12 }
        : pathname === `/posts/${testPost.id}` ? testPost
          : pathname === `/posts/${testPost.id}/comments` ? [comment, { ...comment, id: '30000000-0000-4000-8000-000000000002', parentId: comment.id, body: 'Obrigado!' }]
            : pathname === '/users/me' || pathname === `/users/${profile.id}` ? profile
              : null
    await route.fulfill({ status: body === null ? 404 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) })
  })
})

test('feed público mantém estrutura acessível', async ({ page }) => {
  await page.goto('/#feed')
  await expect(page.getByRole('heading', { level: 1, name: 'Feed de posts' })).toBeAttached()
  await expect(page.getByRole('heading', { name: testPost.title })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Ordenar posts' })).toBeVisible()
  await expectAccessible(page)
})

test('detalhe organiza ações, código e respostas', async ({ page }) => {
  await page.goto(`/#post/${testPost.id}`)
  await expect(page.getByRole('heading', { level: 1, name: testPost.title })).toBeVisible()
  await page.getByRole('button', { name: 'Ver respostas (1)' }).click()
  await expect(page.getByRole('list', { name: 'Respostas a @julio' })).toBeVisible()
  await expectAccessible(page)
})

test('perfil público mantém nome e listas acessíveis', async ({ page }) => {
  await page.goto(`/#perfil/${profile.id}`)
  await expect(page.getByRole('heading', { level: 1, name: profile.name })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Posts do perfil' })).toBeVisible()
  await expectAccessible(page)
})

test('publicação autenticada mantém campos associados aos rótulos', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('code-connect-access-token', 'test-token'))
  await page.goto('/#publicar')
  await expect(page.getByRole('heading', { level: 1, name: 'Novo projeto' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Nome do projeto' })).toBeVisible()
  await expectAccessible(page)
})

test('sobre nós mantém estrutura de conteúdo acessível', async ({ page }) => {
  await page.goto('/#sobre')
  await expect(page.getByRole('heading', { level: 1, name: 'Bem-Vindo ao CodeConnect!' })).toBeVisible()
  await expectAccessible(page)
})
