// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileContainer.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed, provide, ref, onMounted, onUnmounted } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const MobileContainer = MobileContainerPage
export default function MobileContainerPage() {
  const __vm = useCompatSetup(() => {
type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl'

interface Props {
  maxWidth?: string
  padding?: string
  centered?: boolean
  fullHeight?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  maxWidth: 'max-w-7xl',
  padding: 'px-4',
  centered: true,
  fullHeight: false,
})

const currentBreakpoint = ref<Breakpoint>('sm')

const getBreakpoint = (): Breakpoint => {
  const width = window.innerWidth
  if (width >= 1536) return '2xl'
  if (width >= 1280) return 'xl'
  if (width >= 1024) return 'lg'
  if (width >= 768) return 'md'
  return 'sm'
}

const updateBreakpoint = () => {
  currentBreakpoint.value = getBreakpoint()
}

onMounted(() => {
  updateBreakpoint()
  window.addEventListener('resize', updateBreakpoint)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateBreakpoint)
})

provide('breakpoint', currentBreakpoint)

const containerClasses = computed(() =>
  cn(
    'w-full mx-auto transition-all duration-300',
    props.maxWidth,
    props.padding,
    props.centered && 'mx-auto',
    props.fullHeight && 'min-h-screen',
    'bg-background text-foreground'
  )
)

    return { __jsx: () => (
<div className={cn("vs-oxe9l0", containerClasses.value)}><SlotCompat breakpoint={currentBreakpoint.value} /></div>
    ) }
  })
  return __vm.__jsx()
}
