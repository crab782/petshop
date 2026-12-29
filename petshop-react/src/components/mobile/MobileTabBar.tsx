import * as React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface TabBarItem {
  key: string
  label: string
  icon: string | LucideIcon | React.ComponentType<{ className?: string }>
  activeIcon?: string | LucideIcon
  path?: string
  badge?: number | string
}

export interface MobileTabBarProps {
  items: TabBarItem[]
  activeIndex?: number
  fixed?: boolean
  showBadge?: boolean
  onChange?: (index: number, item: TabBarItem) => void
}

/** 对应 Vue MobileTabBar.vue：v-model:activeIndex → activeIndex + onChange，router.push 保留 */
export function MobileTabBar({
  items,
  activeIndex = 0,
  fixed = true,
  showBadge = true,
  onChange,
}: MobileTabBarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const handleItemClick = (index: number, item: TabBarItem) => {
    onChange?.(index, item)
    if (item.path) navigate(item.path)
  }

  const isActive = (index: number, item: TabBarItem): boolean => {
    if (item.path && location.pathname === item.path) return true
    return index === activeIndex
  }

  const tabbarClasses = cn(
    'w-full bg-background border-t border-border transition-all duration-300',
    fixed && 'fixed bottom-0 left-0 z-50',
    'dark:bg-background dark:border-border',
    'mobile-tabbar-safe-area'
  )

  return (
    <nav className={tabbarClasses}>
      <div className="flex items-center justify-around h-14">
        {items.map((item, index) => {
          const IconComp = typeof item.icon !== 'string' ? item.icon : null
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleItemClick(index, item)}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full relative',
                isActive(index, item) ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <div className="relative">
                {IconComp ? <IconComp className="w-6 h-6" /> : <span className="text-xl">{item.icon as string}</span>}
                {showBadge && item.badge && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 text-xs text-white bg-destructive rounded-full flex items-center justify-center">
                    {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-xs mt-1">{item.label}</span>
            </button>
          )
        })}
      </div>
      <style>{'.mobile-tabbar-safe-area { padding-bottom: env(safe-area-inset-bottom, 0); }'}</style>
    </nav>
  )
}
