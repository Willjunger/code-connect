import { Button } from '../../atoms/Button/Button'
import type { User } from '../../../auth/api'

type HomePageProps = { user: User; onLogout: () => void }

export function HomePage({ user, onLogout }: HomePageProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4">
      <section className="grid w-full max-w-md gap-6 rounded-2xl bg-surface p-8" aria-label="Área autenticada">
        <h1 className="m-0 text-3xl font-semibold text-foreground">Boas-vindas, {user.name}!</h1>
        <p className="m-0 text-base text-foreground">{user.email}</p>
        <Button type="button" onClick={onLogout}>Sair</Button>
      </section>
    </main>
  )
}
