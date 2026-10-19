import { useCallback, useEffect, useRef, useState } from 'react'
import { createUser, getMe, hasStatus, login, type User } from './auth/api'
import { clearToken, getToken, saveToken } from './auth/session'
import { Button } from './components/atoms/Button/Button'
import { AboutPage } from './components/pages/AboutPage/AboutPage'
import { FeedPage } from './components/pages/FeedPage/FeedPage'
import { LoginPage } from './components/pages/LoginPage/LoginPage'
import { PostDetailPage } from './components/pages/PostDetailPage/PostDetailPage'
import { ProfilePage } from './components/pages/ProfilePage/ProfilePage'
import { PublishPage } from './components/pages/PublishPage/PublishPage'
import { SignupPage } from './components/pages/SignupPage/SignupPage'
import { FeedLayout } from './components/templates/FeedLayout/FeedLayout'
import type { LoginCredentials } from './components/organisms/LoginForm/LoginForm'
import type { SignupCredentials } from './components/organisms/SignupForm/SignupForm'

type Route = { page: 'feed' | 'login' | 'signup' | 'publish' | 'about' | 'profile'; id?: string } | { page: 'post'; id: string }
type AuthState =
  | { status: 'checking' | 'signedOut' | 'connectionError'; user: null }
  | { status: 'signedIn'; user: User }

function routeFromHash(hash: string): Route {
  if (hash === '#login') return { page: 'login' }
  if (hash === '#cadastro') return { page: 'signup' }
  if (hash === '#publicar') return { page: 'publish' }
  if (hash === '#sobre') return { page: 'about' }
  if (hash === '#perfil') return { page: 'profile' }
  if (/^#perfil\/[0-9a-f-]{36}$/i.test(hash)) return { page: 'profile', id: hash.slice(8) }
  if (/^#post\/[0-9a-f-]{36}$/i.test(hash)) return { page: 'post', id: hash.slice(6) }
  return { page: 'feed' }
}

function App() {
  const [route, setRoute] = useState<Route>(() => routeFromHash(window.location.hash))
  const [auth, setAuth] = useState<AuthState>(() => getToken() ? { status: 'checking', user: null } : { status: 'signedOut', user: null })
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const returnTo = useRef<string | null>(null)

  const requireAuth = useCallback((destination: string) => {
    clearToken()
    setAuth({ status: 'signedOut', user: null })
    returnTo.current = destination
    window.location.hash = '#login'
    setRoute({ page: 'login' })
  }, [])

  const restoreSession = useCallback((token: string) => {
    void getMe(token).then((user) => setAuth({ status: 'signedIn', user })).catch((error: unknown) => {
      if (hasStatus(error, 401)) { clearToken(); setAuth({ status: 'signedOut', user: null }) }
      else setAuth({ status: 'connectionError', user: null })
    })
  }, [])

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const token = getToken()
    if (token) restoreSession(token)
  }, [restoreSession])

  useEffect(() => {
    const handleHashChange = () => {
      const next = routeFromHash(window.location.hash)
      window.scrollTo(0, 0)
      if (auth.status === 'signedOut' && !getToken() && (next.page === 'publish' || (next.page === 'profile' && !next.id))) { requireAuth(window.location.hash); return }
      setRoute(next)
      setFormError(null)
      if (next.page !== 'login') setNotice(null)
    }
    window.addEventListener('hashchange', handleHashChange)
    handleHashChange()
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [auth.status, requireAuth])

  useEffect(() => { window.scrollTo(0, 0) }, [route])

  async function authenticate(email: string, password: string, rememberMe: boolean) {
    const token = await login({ email, password })
    const user = await getMe(token)
    saveToken(token, rememberMe)
    setAuth({ status: 'signedIn', user })
    const destination = returnTo.current || '#feed'
    returnTo.current = null
    window.location.hash = destination
    setRoute(routeFromHash(destination))
  }

  async function handleLogin({ email, password, rememberMe }: LoginCredentials) {
    if (pending) return
    setPending(true); setFormError(null); setNotice(null)
    try { await authenticate(email, password, rememberMe) }
    catch (error) { setFormError(hasStatus(error, 401) ? 'Email ou senha incorretos.' : 'Não foi possível entrar. Verifique a conexão e tente novamente.') }
    finally { setPending(false) }
  }

  async function handleSignup({ name, email, password, rememberMe }: SignupCredentials) {
    if (pending) return
    setPending(true); setFormError(null)
    try { await createUser({ name, email, password }) }
    catch (error) {
      setFormError(hasStatus(error, 409) ? 'Este email já está cadastrado.' : hasStatus(error, 400) ? 'Confira os dados informados e tente novamente.' : 'Não foi possível cadastrar. Verifique a conexão e tente novamente.')
      setPending(false); return
    }
    try { await authenticate(email, password, rememberMe) }
    catch { window.location.hash = '#login'; setRoute({ page: 'login' }); setNotice('Conta criada. Faça login para continuar.') }
    finally { setPending(false) }
  }

  function handleLogout() {
    clearToken(); setAuth({ status: 'signedOut', user: null }); setFormError(null); setNotice(null); returnTo.current = null
    window.location.hash = '#feed'; setRoute({ page: 'feed' })
  }

  function handleRetry() {
    const token = getToken()
    if (!token) { handleLogout(); return }
    setAuth({ status: 'checking', user: null }); restoreSession(token)
  }

  if (auth.status === 'checking') return <main className="grid min-h-screen place-items-center bg-canvas text-foreground" role="status">Carregando sessão...</main>
  if (auth.status === 'connectionError') return <main className="grid min-h-screen place-items-center bg-canvas px-4"><section className="grid w-full max-w-md gap-4 rounded-2xl bg-surface p-8 text-foreground" aria-label="Erro de conexão"><h1 className="m-0 text-2xl">Não foi possível carregar sua sessão.</h1><p className="m-0 text-base">Verifique a conexão e tente novamente.</p><Button type="button" onClick={handleRetry}>Tentar novamente</Button><Button type="button" onClick={handleLogout}>Sair</Button></section></main>

  if (route.page === 'login') return <LoginPage pending={pending} error={formError} notice={notice} onSubmit={handleLogin} />
  if (route.page === 'signup') return <SignupPage pending={pending} error={formError} onSubmit={handleSignup} />

  const user = auth.status === 'signedIn' ? auth.user : null
  const active = route.page === 'post' ? 'post' : route.page === 'publish' ? 'publish' : route.page === 'about' ? 'about' : route.page === 'profile' ? 'profile' : 'feed'
  return <FeedLayout user={user} active={active} onLogout={handleLogout} onRequireAuth={requireAuth}>
    {route.page === 'feed' && <FeedPage userId={user?.id || null} onRequireAuth={requireAuth} />}
    {route.page === 'post' && <PostDetailPage key={route.id} id={route.id} userId={user?.id || null} onRequireAuth={requireAuth} />}
    {route.page === 'publish' && user && <PublishPage onPublished={(id) => { window.location.hash = `#post/${id}` }} />}
    {route.page === 'profile' && (route.id || user?.id) && <ProfilePage key={route.id || user?.id} id={(route.id || user?.id)!} userId={user?.id || null} onRequireAuth={requireAuth} />}
    {route.page === 'about' && <AboutPage />}
  </FeedLayout>
}

export default App
