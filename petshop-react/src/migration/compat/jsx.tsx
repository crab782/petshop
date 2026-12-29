import React from 'react'
import { useNavigate } from 'react-router-dom'
import * as Icons from './icons'
import { ElementPlusIcons } from './vue-packages'
import { resolveLocation, type VueRouterLocation } from './router'

type AnyComponent = React.ComponentType<any> | string | null | undefined

function resolveDynamicComponent(is: AnyComponent): React.ComponentType<any> | string | null {
  if (!is) return null
  if (typeof is === 'function' || (typeof is === 'object' && '$$typeof' in (is as object))) {
    return is as React.ComponentType<any>
  }
  if (typeof is === 'string') {
    const iconMap = Icons as Record<string, unknown>
    if (iconMap[is]) return iconMap[is] as React.ComponentType<any>
    const elementMap = ElementPlusIcons as Record<string, unknown>
    if (elementMap[is]) return elementMap[is] as React.ComponentType<any>
    return is
  }
  return null
}

/** Vue `<component :is="..." />` 兼容实现 */
export function DynamicComponent({ is, ...rest }: { is?: AnyComponent; [key: string]: any }) {
  const Component = resolveDynamicComponent(is)
  if (!Component) return null
  return React.createElement(Component, rest)
}

/** Vue `<router-link :to="..." />` 兼容实现 */
export function RouterLinkCompat({ to, onClick, ...rest }: { to?: string | VueRouterLocation; onClick?: React.MouseEventHandler<HTMLAnchorElement>; [key: string]: any }) {
  const navigate = useNavigate()
  const href = typeof to === 'string' ? to : to ? resolveLocation(to) : '#'
  return (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
        event.preventDefault()
        if (to) navigate(resolveLocation(to))
      }}
    />
  )
}

/** Vue `<slot />` 兼容实现：默认插槽透传 children，具名插槽由 vSlot* 属性承载 */
export function SlotCompat({ children }: { children?: React.ReactNode }) {
  return children ? <>{children}</> : null
}
