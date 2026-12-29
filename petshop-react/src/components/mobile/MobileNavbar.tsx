import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, MoreVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface MobileNavbarProps {
  title?: string
  showBack?: boolean
  backText?: string
  rightText?: string
  transparent?: boolean
  fixed?: boolean
  showRightButton?: boolean
  left?: React.ReactNode
  center?: React.ReactNode
  right?: React.ReactNode
  onBack?: () => void
  onRightClick?: () => void
}

/** 对应 Vue MobileNavbar.vue：具名插槽 → ReactNode props，back/rightClick emit → 回调 */
export function MobileNavbar({
  title = '',
  showBack = true,
  backText = '',
  rightText = '',
  transparent = false,
  fixed = true,
  showRightButton = false,
  left,
  center,
  right,
  onBack,
  onRightClick,
}: MobileNavbarProps) {
  const navigate = useNavigate()

  const handleBack = () => {
    onBack?.()
    if (showBack) navigate(-1)
  }

  const navbarClasses = cn(
    'w-full z-50 transition-all duration-300',
    fixed && 'fixed top-0 left-0',
    transparent ? 'bg-transparent' : 'bg-background/95 backdrop-blur border-b border-border',
    'dark:bg-background/95 dark:border-border'
  )

  return (
    <header className={navbarClasses}>
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center min-w-[60px]">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-accent transition-colors"
              aria-label="返回"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {backText && <span className="ml-2 text-sm">{backText}</span>}
          {left}
        </div>

        <div className="flex-1 text-center">
          {title && <h1 className="text-base font-semibold truncate">{title}</h1>}
          {center}
        </div>

        <div className="flex items-center justify-end min-w-[60px]">
          {showRightButton && (
            <button
              type="button"
              onClick={onRightClick}
              className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-accent transition-colors"
              aria-label="更多"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          )}
          {rightText && <span className="text-sm text-primary">{rightText}</span>}
          {right}
        </div>
      </div>
    </header>
  )
}
