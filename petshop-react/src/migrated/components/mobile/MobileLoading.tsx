// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileLoading.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'
const text: any = undefined
const skeletonRows: any = undefined





export const MobileLoading = MobileLoadingPage
export default function MobileLoadingPage() {
  const __vm = useCompatSetup(() => {
type LoadingType = 'spinner' | 'dots' | 'skeleton' | 'empty'

interface Props {
  type?: LoadingType
  loading?: boolean
  empty?: boolean
  text?: string
  skeletonRows?: number
  skeletonAvatar?: boolean
  emptyIcon?: string
  emptyText?: string
  fullscreen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'spinner',
  loading: true,
  empty: false,
  text: '加载中...',
  skeletonRows: 3,
  skeletonAvatar: false,
  emptyIcon: '',
  emptyText: '暂无数据',
  fullscreen: false,
})

const containerClasses = computed(() =>
  cn(
    'flex flex-col items-center justify-center',
    props.fullscreen ? 'fixed inset-0 bg-background/80 z-50' : 'min-h-[200px] py-8'
  )
)

const spinnerClasses = computed(() =>
  cn('w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin')
)

const dotClasses = computed(() =>
  cn('flex gap-1')
)

const skeletonItemClasses = computed(() =>
  cn('h-4 bg-muted rounded animate-pulse')
)

    return { __jsx: () => (
<div className={"vs-5gxkn mobile-loading"}><div className={cn("", containerClasses.value)}><><div className={cn("", spinnerClasses.value)} />
<span className={"mt-3 text-sm text-muted-foreground"}>{text}</span></>
<><div className={cn("", dotClasses.value)}><span className={"w-2 h-2 bg-primary rounded-full animate-bounce"} style={["animation-delay: 0ms"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"w-2 h-2 bg-primary rounded-full animate-bounce"} style={["animation-delay: 150ms"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"w-2 h-2 bg-primary rounded-full animate-bounce"} style={["animation-delay: 300ms"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"mt-3 text-sm text-muted-foreground"}>{text}</span></>
<><div className={"w-full px-4 space-y-4"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 bg-muted rounded-full animate-pulse"} />
<div className={"flex-1 space-y-2"}><div className={"h-4 bg-muted rounded animate-pulse w-3/4"} />
<div className={"h-3 bg-muted rounded animate-pulse w-1/2"} /></div></div>
{(skeletonRows)?.map((i) => (<div className={"space-y-2"} key={i}><div className={cn("", skeletonItemClasses.value)} style={[{ width: `${100 - (i - 1) * 15}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>))}</div></>
<SlotCompat name={"loading"}><span className={"mt-3 text-sm text-muted-foreground"}>{text}</span></SlotCompat></div>
null
null</div>
    ) }
  })
  return __vm.__jsx()
}
