import { cva } from 'class-variance-authority'
import type { ReactNode } from 'react'
import type { User } from '../../../auth/api'
import { Button } from '../../atoms/Button/Button'

type Props = { user: User | null; active: 'feed' | 'profile' | 'about' | 'publish' | 'post'; onLogout: () => void; onRequireAuth: (hash: string) => void; children: ReactNode }

function Logo() {
  return <a href="#feed" aria-label="Code Connect — Feed" className="relative block h-10 w-[127px] shrink-0">
    <img alt="" src="/feed-assets/logo-1.svg" className="absolute top-[14px] left-0" />
    <img alt="" src="/feed-assets/logo-2.svg" className="absolute top-[6px] left-3" />
    <img alt="" src="/feed-assets/logo-3.svg" className="absolute top-0 left-[34px]" />
  </a>
}

function Icon({ name }: { name: string }) { return <span aria-hidden="true" className="font-material-icons text-2xl">{name}</span> }

const menuItemVariants = cva('flex flex-col items-center gap-1 text-center no-underline hover:text-accent focus-visible:outline-2 focus-visible:outline-accent', {
  variants: {
    placement: { sidebar: 'py-2 text-lg', bottom: 'min-w-16 text-xs' },
    active: { true: 'text-foreground', false: 'text-muted' },
  },
  defaultVariants: { active: false },
})

export function FeedLayout({ user, active, onLogout, onRequireAuth, children }: Props) {
  const nav = [
    { href: '#feed', icon: 'feed', label: 'Feed', key: 'feed' },
    { href: '#perfil', icon: 'account_circle', label: 'Perfil', key: 'profile' },
    { href: '#sobre', icon: 'info', label: 'Sobre nós', key: 'about' },
  ]
  return <div className="min-h-screen bg-canvas px-4 pb-28 md:px-10 md:pb-32 xl:px-8 xl:pb-0">
    <div className="mx-auto flex w-full max-w-[1200px] gap-7 pt-14 md:pt-10 xl:pt-14">
      <aside className="hidden w-[177px] shrink-0 flex-col items-center gap-16 rounded-lg bg-surface px-4 py-10 xl:flex">
        <Logo />
        <nav aria-label="Menu lateral" className="flex w-full flex-col items-center gap-8">
          <Button variant="outline" showArrow={false} onClick={() => user ? window.location.hash = '#publicar' : onRequireAuth('#publicar')}>Publicar</Button>
          {nav.map((item) => <a key={item.key} href={item.href} aria-current={active === item.key ? 'page' : undefined} className={menuItemVariants({ placement: 'sidebar', active: active === item.key })}><Icon name={item.icon} />{item.label}</a>)}
          {user ? <button type="button" onClick={onLogout} className={menuItemVariants({ placement: 'sidebar' })}><Icon name="logout" />Sair</button> : <a href="#login" className={menuItemVariants({ placement: 'sidebar' })}><Icon name="login" />Login</a>}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="mb-8 flex flex-col items-center gap-8 md:flex-row md:justify-between xl:hidden"><Logo /><Button variant="outline" width="auto" showArrow={false} onClick={() => user ? window.location.hash = '#publicar' : onRequireAuth('#publicar')}>Publicar</Button></header>
        <main>{children}</main>
      </div>
    </div>
    <nav aria-label="Menu principal" className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-muted bg-surface px-2 py-3 xl:hidden">
      {nav.map((item) => <a key={item.key} href={item.href} aria-current={active === item.key ? 'page' : undefined} className={menuItemVariants({ placement: 'bottom', active: active === item.key })}><Icon name={item.icon} />{item.label}</a>)}
      {user ? <button type="button" onClick={onLogout} className={menuItemVariants({ placement: 'bottom' })}><Icon name="logout" />Sair</button> : <a href="#login" className={menuItemVariants({ placement: 'bottom' })}><Icon name="login" />Login</a>}
    </nav>
  </div>
}
