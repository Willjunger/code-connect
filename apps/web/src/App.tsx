import { useEffect, useState } from 'react'
import { LoginPage } from './components/pages/LoginPage/LoginPage'
import { SignupPage } from './components/pages/SignupPage/SignupPage'

type AuthRoute = 'login' | 'signup'

function routeFromHash(hash: string): AuthRoute | null {
  if (hash === '#cadastro') return 'signup'
  if (hash === '#login' || hash === '') return 'login'
  return null
}

function App() {
  const [route, setRoute] = useState<AuthRoute>(() => routeFromHash(window.location.hash) ?? 'login')

  useEffect(() => {
    function handleHashChange() {
      const nextRoute = routeFromHash(window.location.hash)
      if (nextRoute) setRoute(nextRoute)
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return route === 'signup' ? <SignupPage /> : <LoginPage />
}

export default App
