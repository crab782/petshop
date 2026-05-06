<script setup lang="ts">
import { computed, provide, ref, onMounted, onUnmounted } from 'vue'
import { cn } from '@/lib/utils'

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
</script>

<template>
  <div :class="containerClasses">
    <slot :breakpoint="currentBreakpoint" />
  </div>
</template>
