import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useAppStore } from './stores/useAppStore'
import { router, type VueRouteMeta } from './router'
import { permissionGuard } from './router/permission'
import { syncTheme } from './init'
import { appEnv } from './config/env'
import { buildLoginRedirect, setAuthExpiredHandler } from './auth'

type RouteMatchWithHandle = { route?: { handle?: VueRouteMeta } }

function App() {
  const token = useAppStore((state) => state.token)
  const role = useAppStore((state) => state.role)
  const theme = useAppStore((state) => state.config.theme)

  useEffect(() => {
    syncTheme(theme)
  }, [theme])

  useEffect(() => {
    setAuthExpiredHandler((role, fullPath) => {
      router.navigate(buildLoginRedirect(role, fullPath), { replace: true })
    })
    return () => setAuthExpiredHandler(null)
  }, [])

  useEffect(() => {
    const authState = {
      isAuthenticated: !!token,
      userRole: role || undefined,
      token: token || undefined
    }

    const syncRouteEffects = () => {
      // 合并父子路由 handle，等价于 Vue Router 的 to.meta
      const meta: VueRouteMeta = {}
      for (const match of router.state.matches as RouteMatchWithHandle[]) {
        Object.assign(meta, match.route?.handle)
      }

      permissionGuard({
        auth: authState,
        navigate: router.navigate,
        location: router.state.location,
        meta
      })

      document.title = meta.title ? `${meta.title} - ${appEnv.appTitle}` : appEnv.appTitle
      window.scrollTo(0, 0)
    }

    syncRouteEffects()
    return router.subscribe(syncRouteEffects)
  }, [token, role])

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-right" />
    </>
  )
}

export default App
