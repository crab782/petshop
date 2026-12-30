/* eslint-disable react-refresh/only-export-components */
import * as React from 'react'
import { cn } from '@/lib/utils'

export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl'

const BreakpointContext = React.createContext<Breakpoint>('sm')

export function useBreakpoint(): Breakpoint {
  return React.useContext(BreakpointContext)
}

const getBreakpoint = (): Breakpoint => {
  const width = window.innerWidth
  if (width >= 1536) return '2xl'
  if (width >= 1280) return 'xl'
  if (width >= 1024) return 'lg'
  if (width >= 768) return 'md'
  return 'sm'
}

export interface MobileContainerProps {
  maxWidth?: string
  padding?: string
  centered?: boolean
  fullHeight?: boolean
  className?: string
  children?: React.ReactNode | ((breakpoint: Breakpoint) => React.ReactNode)
}

/** 对应 Vue MobileContainer.vue：provide('breakpoint') → Context；作用域插槽 → render prop */
export function MobileContainer({
  maxWidth = 'max-w-7xl',
  padding = 'px-4',
  centered = true,
  fullHeight = false,
  className,
  children,
}: MobileContainerProps) {
  const [breakpoint, setBreakpoint] = React.useState<Breakpoint>('sm')

  React.useEffect(() => {
    const updateBreakpoint = () => setBreakpoint(getBreakpoint())
    updateBreakpoint()
    window.addEventListener('resize', updateBreakpoint)
    return () => window.removeEventListener('resize', updateBreakpoint)
  }, [])

  const containerClasses = cn(
    'w-full mx-auto transition-all duration-300',
    maxWidth,
    padding,
    centered && 'mx-auto',
    fullHeight && 'min-h-screen',
    'bg-background text-foreground',
    className
  )

  return (
    <BreakpointContext.Provider value={breakpoint}>
      <div className={containerClasses}>
        {typeof children === 'function' ? children(breakpoint) : children}
      </div>
    </BreakpointContext.Provider>
  )
}
