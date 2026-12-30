// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileLongPress.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onUnmounted } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const menuItems: any = undefined




export const MobileLongPress = MobileLongPressPage
export default function MobileLongPressPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div ref={__bindRef(containerRef)} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} onTouchMove={handleTouchMove} onMouseDown={handleTouchStart} onMouseUp={handleTouchEnd} onMouseLeave={handleTouchEnd} onContextMenu={(e) => { e.preventDefault();  }} className={cn("vs-nigevy", [
      'relative',
      isPressed.value ? 'opacity-80' : '',
    ])}><SlotCompat  />
<ElCompat __tag="Teleport">{showMenu.value ? (<div className={"fixed inset-0 bg-transparent z-40"} onClick={handleMaskClick} />) : null}
{showMenu.value ? (<div className={cn("", menuClasses.value)} style={[{
          left: `${Math.min(menuPosition.x, window.innerWidth - 160)}px`,
          top: `${Math.min(menuPosition.y, window.innerHeight - 200)}px`,
        }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(menuItems)?.map((item) => (<button key={item.key} onClick={(e) => { handleMenuSelect(item) }} disabled={item.disabled} className={cn("", [
            'w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors',
            item.disabled
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-accent active:bg-accent/50',
            item.destructive ? 'text-destructive' : 'text-foreground',
          ])}>{item.icon ? (<span >{item.icon}</span>) : null}
<span >{item.label}</span></button>))}</div>) : null}</ElCompat></div>
    ) }
  })
  return __vm.__jsx()
}
