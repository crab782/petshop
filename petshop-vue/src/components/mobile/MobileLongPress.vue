<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { cn } from '@/lib/utils'

interface MenuItem {
  key: string
  label: string
  icon?: string
  disabled?: boolean
  destructive?: boolean
}

interface Props {
  duration?: number
  disabled?: boolean
  menuItems: MenuItem[]
}

const props = withDefaults(defineProps<Props>(), {
  duration: 500,
  disabled: false,
})

const emit = defineEmits<{
  (e: 'longPress', event: TouchEvent | MouseEvent): void
  (e: 'select', item: MenuItem): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const isPressed = ref(false)
const showMenu = ref(false)
const menuPosition = ref({ x: 0, y: 0 })
let pressTimer: number | null = null

const menuClasses = computed(() =>
  cn(
    'fixed bg-popover border border-border rounded-lg shadow-lg py-2 min-w-[140px] z-50',
    'animate-in fade-in-0 zoom-in-95 duration-200'
  )
)

const handleTouchStart = (e: TouchEvent | MouseEvent) => {
  if (props.disabled) return
  
  isPressed.value = true
  
  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
  
  pressTimer = window.setTimeout(() => {
    isPressed.value = false
    showMenu.value = true
    menuPosition.value = { x: clientX, y: clientY }
    emit('longPress', e)
  }, props.duration)
}

const handleTouchEnd = () => {
  if (pressTimer) {
    clearTimeout(pressTimer)
    pressTimer = null
  }
  isPressed.value = false
}

const handleTouchMove = () => {
  if (pressTimer) {
    clearTimeout(pressTimer)
    pressTimer = null
  }
  isPressed.value = false
}

const handleMenuSelect = (item: MenuItem) => {
  if (item.disabled) return
  emit('select', item)
  closeMenu()
}

const closeMenu = () => {
  showMenu.value = false
}

const handleMaskClick = () => {
  closeMenu()
}

onUnmounted(() => {
  if (pressTimer) {
    clearTimeout(pressTimer)
  }
})
</script>

<template>
  <div
    ref="containerRef"
    :class="[
      'relative',
      isPressed ? 'opacity-80' : '',
    ]"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    @touchmove="handleTouchMove"
    @mousedown="handleTouchStart"
    @mouseup="handleTouchEnd"
    @mouseleave="handleTouchEnd"
    @contextmenu.prevent
  >
    <slot />
    
    <Teleport to="body">
      <div
        v-if="showMenu"
        class="fixed inset-0 bg-transparent z-40"
        @click="handleMaskClick"
      />
      
      <div
        v-if="showMenu"
        :class="menuClasses"
        :style="{
          left: `${Math.min(menuPosition.x, window.innerWidth - 160)}px`,
          top: `${Math.min(menuPosition.y, window.innerHeight - 200)}px`,
        }"
      >
        <button
          v-for="item in menuItems"
          :key="item.key"
          @click="handleMenuSelect(item)"
          :disabled="item.disabled"
          :class="[
            'w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors',
            item.disabled
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-accent active:bg-accent/50',
            item.destructive ? 'text-destructive' : 'text-foreground',
          ]"
        >
          <span v-if="item.icon">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>
