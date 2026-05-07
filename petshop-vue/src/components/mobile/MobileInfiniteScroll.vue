<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  disabled?: boolean
  loading?: boolean
  finished?: boolean
  immediate?: boolean
  threshold?: number
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  finished: false,
  immediate: false,
  threshold: 100,
})

const emit = defineEmits<{
  (e: 'load'): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const observerRef = ref<HTMLElement | null>(null)
const isLoading = ref(false)

const checkScroll = () => {
  if (props.disabled || props.loading || props.finished || isLoading.value) return
  
  const container = containerRef.value
  if (!container) return
  
  const { scrollTop, scrollHeight, clientHeight } = container
  const distanceToBottom = scrollHeight - scrollTop - clientHeight
  
  if (distanceToBottom <= props.threshold) {
    isLoading.value = true
    emit('load')
  }
}

const handleScroll = () => {
  checkScroll()
}

watch(
  () => props.loading,
  (newVal) => {
    if (!newVal) {
      isLoading.value = false
    }
  }
)

onMounted(() => {
  if (props.immediate) {
    checkScroll()
  }
  
  if (containerRef.value) {
    containerRef.value.addEventListener('scroll', handleScroll, { passive: true })
  }
})

onUnmounted(() => {
  if (containerRef.value) {
    containerRef.value.removeEventListener('scroll', handleScroll)
  }
})

defineExpose({
  check: checkScroll,
})
</script>

<template>
  <div ref="containerRef" class="overflow-auto">
    <slot />
    
    <div ref="observerRef" class="py-4 flex items-center justify-center">
      <div v-if="loading" class="flex items-center gap-2 text-muted-foreground">
        <svg
          class="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span class="text-sm">加载中...</span>
      </div>
      
      <div v-else-if="finished" class="text-muted-foreground text-sm">
        没有更多了
      </div>
    </div>
  </div>
</template>
