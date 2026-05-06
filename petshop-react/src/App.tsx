import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { useAppStore } from './stores/useAppStore'
import { createAppRouter } from './router'
import { permissionGuard } from './router/permission'
import type { UserRole } from './types'

type AppRouter = ReturnType<typeof createAppRouter>

function App() {
  const { token, role } = useAppStore()
  const [router, setRouter] = useState<AppRouter | null>(null)

  useEffect(() => {
    const userRole: UserRole | undefined = role || undefined
    const appRouter = createAppRouter(userRole)
    setRouter(appRouter)
  }, [role])

  useEffect(() => {
    if (!router) return

    const authState = {
      isAuthenticated: !!token,
      userRole: role || undefined,
      token: token || undefined
    }

    const originalNavigate = router.navigate
    router.navigate = function (to: any, options?: any) {
      const currentLocation = router.state.location
      permissionGuard({
        auth: authState,
        navigate: originalNavigate.bind(router),
        location: currentLocation
      })
      return originalNavigate.call(this, to, options)
    }
  }, [router, token, role])

  if (!router) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>加载中...</div>
      </div>
    )
  }

  return <RouterProvider router={router} />
}

export default App
