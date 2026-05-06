<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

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
</script>

<template>
  <div class="mobile-loading">
    <div v-if="loading && !empty" :class="containerClasses">
      <template v-if="type === 'spinner'">
        <div :class="spinnerClasses" />
        <span v-if="text" class="mt-3 text-sm text-muted-foreground">{{ text }}</span>
      </template>

      <template v-else-if="type === 'dots'">
        <div :class="dotClasses">
          <span class="w-2 h-2 bg-primary rounded-full animate-bounce" style="animation-delay: 0ms" />
          <span class="w-2 h-2 bg-primary rounded-full animate-bounce" style="animation-delay: 150ms" />
          <span class="w-2 h-2 bg-primary rounded-full animate-bounce" style="animation-delay: 300ms" />
        </div>
        <span v-if="text" class="mt-3 text-sm text-muted-foreground">{{ text }}</span>
      </template>

      <template v-else-if="type === 'skeleton'">
        <div class="w-full px-4 space-y-4">
          <div v-if="skeletonAvatar" class="flex items-center gap-4">
            <div class="w-12 h-12 bg-muted rounded-full animate-pulse" />
            <div class="flex-1 space-y-2">
              <div class="h-4 bg-muted rounded animate-pulse w-3/4" />
              <div class="h-3 bg-muted rounded animate-pulse w-1/2" />
            </div>
          </div>
          <div v-for="i in skeletonRows" :key="i" class="space-y-2">
            <div :class="skeletonItemClasses" :style="{ width: `${100 - (i - 1) * 15}%` }" />
          </div>
        </div>
      </template>

      <slot name="loading">
        <span v-if="type !== 'skeleton' && text" class="mt-3 text-sm text-muted-foreground">{{ text }}</span>
      </slot>
    </div>

    <div v-else-if="empty" :class="containerClasses">
      <slot name="empty">
        <div class="flex flex-col items-center">
          <svg
            v-if="!emptyIcon"
            class="w-16 h-16 text-muted-foreground/50 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <span v-else v-html="emptyIcon" />
          <span class="text-sm text-muted-foreground">{{ emptyText }}</span>
        </div>
      </slot>
    </div>

    <div v-else>
      <slot />
    </div>
  </div>
</template>
