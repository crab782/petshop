<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  visible?: boolean
  title?: string
  content?: string
  showConfirm?: boolean
  showCancel?: boolean
  confirmText?: string
  cancelText?: string
  closeOnClickOverlay?: boolean
  swipeToClose?: boolean
  position?: 'center' | 'bottom'
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '',
  content: '',
  showConfirm: true,
  showCancel: true,
  confirmText: '确定',
  cancelText: '取消',
  closeOnClickOverlay: true,
  swipeToClose: true,
  position: 'center',
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
  (e: 'close'): void
}>()

const startY = ref(0)
const currentY = ref(0)
const isDragging = ref(false)
const dragOffset = ref(0)

const transformStyle = computed(() => {
  if (props.position === 'bottom' && isDragging.value) {
    return `translateY(${Math.max(0, dragOffset.value)}px)`
  }
  return ''
})

const overlayClasses = computed(() =>
  cn(
    'fixed inset-0 bg-black/50 z-50 transition-opacity duration-300',
    props.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
  )
)

const dialogClasses = computed(() =>
  cn(
    'fixed z-50 bg-background rounded-xl overflow-hidden shadow-lg',
    'transition-all duration-300',
    props.position === 'center'
      ? [
          'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
          'w-[85%] max-w-[320px]',
          props.visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none',
        ]
      : [
          'bottom-0 left-0 right-0 rounded-b-none rounded-t-2xl',
          props.visible ? 'translate-y-0' : 'translate-y-full',
        ]
  )
)

const handleTouchStart = (event: TouchEvent) => {
  if (!props.swipeToClose || props.position !== 'bottom') return
  isDragging.value = true
  startY.value = event.touches[0].clientY
  currentY.value = startY.value
}

const handleTouchMove = (event: TouchEvent) => {
  if (!isDragging.value) return
  currentY.value = event.touches[0].clientY
  dragOffset.value = currentY.value - startY.value
}

const handleTouchEnd = () => {
  if (!isDragging.value) return

  if (dragOffset.value > 100) {
    close()
  }

  isDragging.value = false
  dragOffset.value = 0
}

const handleConfirm = () => {
  emit('confirm')
  close()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const handleOverlayClick = () => {
  if (props.closeOnClickOverlay) {
    close()
  }
}

const close = () => {
  emit('update:visible', false)
  emit('close')
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
)
</script>

<template>
  <div class="mobile-dialog">
    <div :class="overlayClasses" @click="handleOverlayClick" />

    <div
      :class="dialogClasses"
      :style="{ transform: transformStyle || undefined }"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    >
      <div
        v-if="position === 'bottom'"
        class="flex justify-center pt-3 pb-1"
      >
        <div class="w-10 h-1 rounded-full bg-muted" />
      </div>

      <div v-if="title" class="px-6 py-4 text-center border-b border-border">
        <h3 class="text-lg font-medium text-foreground">{{ title }}</h3>
      </div>

      <div class="px-6 py-4">
        <slot>
          <p v-if="content" class="text-base text-muted-foreground text-center leading-relaxed">
            {{ content }}
          </p>
        </slot>
      </div>

      <div
        v-if="showConfirm || showCancel"
        class="flex border-t border-border"
      >
        <button
          v-if="showCancel"
          class="flex-1 py-4 text-base text-muted-foreground active:bg-accent/50 transition-colors touch-manipulation border-r border-border"
          @click="handleCancel"
        >
          {{ cancelText }}
        </button>
        <button
          v-if="showConfirm"
          class="flex-1 py-4 text-base text-primary font-medium active:bg-accent/50 transition-colors touch-manipulation"
          @click="handleConfirm"
        >
          {{ confirmText }}
        </button>
      </div>

      <div v-if="position === 'bottom'" class="h-[env(safe-area-inset-bottom)]" />
    </div>
  </div>
</template>
