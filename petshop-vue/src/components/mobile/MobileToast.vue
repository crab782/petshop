<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { cn } from '@/lib/utils'

type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

interface Props {
  message?: string
  type?: ToastType
  duration?: number
  icon?: string
  visible?: boolean
  position?: 'top' | 'center' | 'bottom'
}

const props = withDefaults(defineProps<Props>(), {
  message: '',
  type: 'info',
  duration: 2000,
  icon: '',
  visible: false,
  position: 'center',
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'close'): void
}>()

const show = ref(props.visible)
let timer: ReturnType<typeof setTimeout> | null = null

const iconMap: Record<ToastType, string> = {
  success: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>`,
  error: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>`,
  warning: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`,
  info: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
  loading: `<svg class="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`,
}

const iconColorMap: Record<ToastType, string> = {
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
  loading: 'text-primary',
}

const positionClasses = computed(() => {
  const positions: Record<string, string> = {
    top: 'top-[20%]',
    center: 'top-1/2 -translate-y-1/2',
    bottom: 'bottom-[20%]',
  }
  return positions[props.position]
})

const toastClasses = computed(() =>
  cn(
    'fixed left-1/2 -translate-x-1/2 z-[9999]',
    'flex items-center gap-3 px-5 py-3 rounded-lg',
    'bg-black/80 text-white',
    'transition-all duration-300',
    positionClasses.value,
    show.value ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'
  )
)

const displayIcon = computed(() => {
  if (props.icon) return props.icon
  return iconMap[props.type]
})

const iconClasses = computed(() => iconColorMap[props.type])

watch(
  () => props.visible,
  (val) => {
    if (val) {
      open()
    } else {
      close()
    }
  }
)

const open = () => {
  show.value = true
  emit('update:visible', true)

  if (props.duration > 0 && props.type !== 'loading') {
    timer = setTimeout(() => {
      close()
    }, props.duration)
  }
}

const close = () => {
  show.value = false
  emit('update:visible', false)
  emit('close')

  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

onMounted(() => {
  if (props.visible) {
    open()
  }
})

defineExpose({
  open,
  close,
})
</script>

<template>
  <Teleport to="body">
    <div :class="toastClasses">
      <span v-if="displayIcon" :class="iconClasses" v-html="displayIcon" />
      <span v-if="message" class="text-sm">{{ message }}</span>
      <slot />
    </div>
  </Teleport>
</template>
