/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Circle, LogOut } from 'lucide-react'
import { useDynamicMenu } from '@/permissions'
import type { LayoutMenuIcon, MenuItem } from './menuConfig/types'
import './layout.css'

export type { MenuItem, LayoutMenuIcon } from './menuConfig/types'

export interface SidebarProps {
  menuItems: MenuItem[]
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  logoText?: string
  logoIcon?: React.ReactNode
  showLogo?: boolean
  expandedWidth?: string
  collapsedWidth?: string
  showLogout?: boolean
  onLogout?: () => void
  logoutLabel?: string
  /** 是否按当前权限过滤带 permission 元数据的菜单项，默认 true */
  filterByPermission?: boolean
  strictRole?: boolean
  theme?: 'light' | 'dark'
  mode?: 'inline' | 'vertical' | 'horizontal'
  style?: React.CSSProperties
  className?: string
}

/** 收集当前路径对应的所有父级菜单 key，等价于 el-menu 的默认展开行为 */
export function collectParentKeys(items: MenuItem[], pathname: string, parents: string[] = []): string[] {
  for (const item of items) {
    const nextParents = [...parents, item.key]
    if (item.key === pathname) return parents
    if (item.children?.length) {
      const matched = collectParentKeys(item.children, pathname, nextParents)
      if (matched.length) return matched
    }
  }
  return []
}

export function hasActiveDescendant(item: MenuItem, pathname: string): boolean {
  if (!item.children?.length) return false
  return item.children.some(
    (child) => child.key === pathname || hasActiveDescendant(child, pathname)
  )
}

function renderIcon(icon: LayoutMenuIcon | undefined, size: number, className?: string): React.ReactNode {
  if (!icon) return null
  if (typeof icon === 'string') {
    return <Circle size={size} className={className} />
  }
  if (React.isValidElement(icon)) return icon
  const IconComponent = icon as React.ComponentType<{ size?: number; className?: string }>
  return <IconComponent size={size} className={className} />
}

interface MenuBranchProps {
  items: MenuItem[]
  level: number
  collapsed: boolean
  pathname: string
  expandedMenus: Set<string>
  onToggle: (key: string) => void
}

function MenuBranch({ items, level, collapsed, pathname, expandedMenus, onToggle }: MenuBranchProps) {
  return (
    <ul className={level === 1 ? 'space-y-1 px-2' : 'mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1'}>
      {items.map((item) => {
        const isGroup = Boolean(item.children?.length)
        const isActive = pathname === item.key
        const activeChild = isGroup && hasActiveDescendant(item, pathname)
        const expanded = expandedMenus.has(item.key)
        const iconSize = level === 1 ? 20 : level === 2 ? 18 : 16
        const labelClass = 'flex-1 whitespace-nowrap'
        const baseClass =
          level === 1
            ? 'w-full flex items-center gap-3 px-3 min-h-[48px] py-2 rounded-lg transition-all duration-200 text-left'
            : 'w-full flex items-center gap-3 px-3 min-h-[40px] py-2 rounded-lg transition-all duration-200 text-left text-sm'
        const activeClass = isActive || activeChild
          ? 'bg-green-500 text-white translate-x-1'
          : level === 1
            ? 'text-gray-700 hover:bg-gray-100 hover:translate-x-1'
            : 'text-gray-600 hover:bg-gray-100 hover:translate-x-1'

        if (isGroup) {
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => onToggle(item.key)}
                className={`${baseClass} ${activeClass}`}
                title={collapsed ? item.label : undefined}
              >
                {renderIcon(item.icon, iconSize, `shrink-0 ${collapsed && level === 1 ? 'mx-auto' : ''}`)}
                {!collapsed && <span className={labelClass}>{item.label}</span>}
                {!collapsed && (
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                  />
                )}
              </button>
              {(!collapsed || level > 1) && (
                <div className={expanded ? undefined : 'hidden'}>
                  <MenuBranch
                    items={item.children!}
                    level={level + 1}
                    collapsed={collapsed}
                    pathname={pathname}
                    expandedMenus={expandedMenus}
                    onToggle={onToggle}
                  />
                </div>
              )}
            </li>
          )
        }

        return (
          <li key={item.key}>
            <Link
              to={item.key}
              className={`${baseClass} ${activeClass}`}
              title={collapsed ? item.label : undefined}
            >
              {renderIcon(item.icon, iconSize, `shrink-0 ${collapsed && level === 1 ? 'mx-auto' : ''}`)}
              {!collapsed && <span className={labelClass}>{item.label}</span>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** 对应 Vue AdminLayout / UserLayout / MerchantLayout / BILayout / DeveloperLayout 的侧栏 */
export const Sidebar: React.FC<SidebarProps> = ({
  menuItems,
  collapsed = false,
  logoText = '宠物家园',
  logoIcon,
  showLogo = true,
  expandedWidth = 'w-52',
  collapsedWidth = 'w-16',
  showLogout = false,
  onLogout,
  logoutLabel = '退出登录',
  filterByPermission = true,
  strictRole = false,
  style,
  className = '',
}) => {
  const { pathname } = useLocation()
  const authorizedMenuItems = useDynamicMenu(menuItems, { strictRole })
  const visibleMenuItems = filterByPermission ? authorizedMenuItems : menuItems
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(
    () => new Set(collectParentKeys(visibleMenuItems, pathname))
  )

  useEffect(() => {
    const parentKeys = collectParentKeys(visibleMenuItems, pathname)
    if (!parentKeys.length) return
    setExpandedMenus((prev) => {
      if (parentKeys.every((key) => prev.has(key))) return prev
      const next = new Set(prev)
      for (const key of parentKeys) next.add(key)
      return next
    })
  }, [visibleMenuItems, pathname])

  const toggleMenu = (key: string) => {
    setExpandedMenus((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const asideClass = useMemo(
    () =>
      [
        'petshop-layout-aside',
        'bg-white border-r border-gray-200 shadow-md transition-all duration-300 overflow-hidden flex flex-col shrink-0',
        collapsed ? collapsedWidth : expandedWidth,
        className,
      ].join(' '),
    [collapsed, collapsedWidth, expandedWidth, className]
  )

  return (
    <aside className={asideClass} style={style}>
      {showLogo && (
        <div className="h-[60px] flex items-center justify-center gap-2 text-green-500 text-lg font-bold border-b border-gray-200 bg-white shadow-sm shrink-0">
          {logoIcon ?? <i className="fa fa-paw text-2xl" aria-hidden="true" />}
          {!collapsed && <span className="whitespace-nowrap">{logoText}</span>}
        </div>
      )}

      <nav className="petshop-layout-nav flex-1 overflow-y-auto py-2" aria-label="主导航">
        <MenuBranch
          items={visibleMenuItems}
          level={1}
          collapsed={collapsed}
          pathname={pathname}
          expandedMenus={expandedMenus}
          onToggle={toggleMenu}
        />
        {showLogout && (
          <ul className="space-y-1 px-2">
            <li>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-gray-100"
                title={collapsed ? logoutLabel : undefined}
              >
                <LogOut size={20} className={`shrink-0 ${collapsed ? 'mx-auto' : ''}`} />
                {!collapsed && <span className="whitespace-nowrap">{logoutLabel}</span>}
              </button>
            </li>
          </ul>
        )}
      </nav>
    </aside>
  )
}

export default Sidebar
