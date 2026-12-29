import * as React from 'react'
import { cn } from '@/lib/utils'

export type MobileLoadingType = 'spinner' | 'dots' | 'skeleton' | 'empty'

export interface MobileLoadingProps {
  type?: MobileLoadingType
  loading?: boolean
  empty?: boolean
  text?: string
  skeletonRows?: number
  skeletonAvatar?: boolean
  emptyIcon?: string
  emptyText?: string
  fullscreen?: boolean
  loadingSlot?: React.ReactNode
  emptySlot?: React.ReactNode
  children?: React.ReactNode
}

/** 对应 Vue MobileLoading.vue：loading/empty 具名插槽 → ReactNode props */
export function MobileLoading({
  type = 'spinner',
  loading = true,
  empty = false,
  text = '加载中...',
  skeletonRows = 3,
  skeletonAvatar = false,
  emptyIcon = '',
  emptyText = '暂无数据',
  fullscreen = false,
  loadingSlot,
  emptySlot,
  children,
}: MobileLoadingProps) {
  const containerClasses = cn(
    'flex flex-col items-center justify-center',
    fullscreen ? 'fixed inset-0 bg-background/80 z-50' : 'min-h-[200px] py-8'
  )

  if (loading && !empty) {
    return (
      <div className="mobile-loading">
        <div className={containerClasses}>
          {type === 'spinner' && (
            <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          )}

          {type === 'dots' && (
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}

          {type === 'skeleton' && (
            <div className="w-full px-4 space-y-4">
              {skeletonAvatar && (
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-muted rounded-full animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                  </div>
                </div>
              )}
              {Array.from({ length: skeletonRows }, (_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse" style={{ width: `${100 - i * 15}%` }} />
                </div>
              ))}
            </div>
          )}

          {loadingSlot ?? (type !== 'skeleton' && text && (
            <span className="mt-3 text-sm text-muted-foreground">{text}</span>
          ))}
        </div>
      </div>
    )
  }

  if (empty) {
    return (
      <div className="mobile-loading">
        <div className={containerClasses}>
          {emptySlot ?? (
            <div className="flex flex-col items-center">
              {/* emptyIcon 与 Vue v-html 等价，调用方应仅传入可信的图标 HTML */}
              {!emptyIcon ? (
                <svg className="w-16 h-16 text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              ) : (
                <span dangerouslySetInnerHTML={{ __html: emptyIcon }} />
              )}
              <span className="text-sm text-muted-foreground">{emptyText}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  return <div className="mobile-loading">{children}</div>
}
